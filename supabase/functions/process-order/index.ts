import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
}

// Helper to return business/provider errors as 200 OK with { success: false, error }
// This prevents the frontend from crashing on non-2xx responses
const okError = (error: string) =>
  new Response(
    JSON.stringify({ success: false, error }),
    { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )

const uuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

interface ProviderResponse {
  order?: string | number;
  error?: string;
  status?: string;
  message?: string;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { order_id } = await req.json()

    if (!order_id) {
      return okError('order_id is required')
    }

    if (typeof order_id !== 'string' || !uuidRegex.test(order_id)) {
      return okError('order_id must be a valid UUID')
    }

    // Create Supabase client with service role for full access
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Fetch order with service and provider details
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select(`
        *,
        services (
          name,
          provider_id,
          provider_service_id,
          drip_feed_enabled,
          min_quantity,
          providers (
            id,
            api_url,
            api_key,
            is_active
          )
        )
      `)
      .eq('id', order_id)
      .maybeSingle()

    if (orderError) {
      console.error('Error fetching order:', orderError)
      return okError('Failed to fetch order')
    }

    if (!order) {
      return okError('Order not found')
    }

    // Check if order is already processed
    if (order.provider_order_id) {
      return okError(`Order already processed (Provider ID: ${order.provider_order_id})`)
    }

    // Record the order debit transaction if not already recorded (idempotent on order_id+type)
    {
      const { data: existingTx } = await supabase
        .from('transactions')
        .select('id')
        .eq('order_id', order_id)
        .eq('type', 'order')
        .maybeSingle()

      if (!existingTx) {
        const { data: wal } = await supabase
          .from('wallets')
          .select('balance')
          .eq('user_id', order.user_id)
          .single()

        await supabase.from('transactions').insert({
          user_id: order.user_id,
          type: 'order',
          amount: -Number(order.price),
          balance_after: wal ? Number(wal.balance) : 0,
          order_id: order_id,
          description: `Order #${order.order_number}`,
          status: 'completed',
        })
      }
    }


    const service = order.services
    const provider = service?.providers

    if (!provider || !provider.is_active) {
      await supabase
        .from('orders')
        .update({ 
          status: 'failed', 
          error_message: 'No active provider configured for this service' 
        })
        .eq('id', order_id)

      return okError('No active provider configured')
    }

    console.log(`Processing order ${order_id} with provider ${provider.id}`)
    console.log(`Order details: quantity=${order.quantity}, is_drip_feed=${order.is_drip_feed}, drip_runs=${order.drip_runs}, drip_interval=${order.drip_interval}, drip_interval_unit=${order.drip_interval_unit}`)

    // Validate drip-feed order against service capability
    // SMART CHECK: Only validate if order is actually drip-feed AND has multiple runs
    const isActualDripFeed = order.is_drip_feed && order.drip_runs && order.drip_runs > 1
    
    if (isActualDripFeed && !service.drip_feed_enabled) {
      // Check if we can convert to direct order
      console.log(`Service ${service.provider_service_id} does not support drip-feed, checking if can convert to direct order...`)
      
      // If quantity is reasonable, convert to direct order
      const canConvertToDirect = order.quantity >= (service.min_quantity || 100)
      
      if (canConvertToDirect) {
        console.log(`Converting drip-feed order to direct order: quantity=${order.quantity}`)
        // Update order to be non-drip
        await supabase
          .from('orders')
          .update({ 
            is_drip_feed: false,
            drip_runs: 1,
            drip_interval: null,
            drip_interval_unit: null,
          })
          .eq('id', order_id)
        
        // Update local variable
        order.is_drip_feed = false
        order.drip_runs = 1
      } else {
        await supabase
          .from('orders')
          .update({ 
            status: 'failed', 
            error_message: 'This service does not support drip-feed delivery' 
          })
          .eq('id', order_id)

        return okError('This service does not support drip-feed delivery')
      }
    }

    // Helper function to convert interval to minutes (provider APIs expect minutes)
    const convertIntervalToMinutes = (interval: number, unit: string | null): number => {
      switch (unit) {
        case 'hours':
          return interval * 60
        case 'days':
          return interval * 1440
        case 'minutes':
        default:
          return interval
      }
    }

    // Determine if this is a drip-feed order with valid parameters
    // SMART CHECK: Only use drip-feed if is_drip_feed=true AND runs > 1
    const isDripFeed =
      order.is_drip_feed === true &&
      order.drip_runs &&
      order.drip_runs > 1 &&
      order.drip_interval &&
      order.drip_interval >= 1

    // IMPORTANT (provider mapping): For YoYoMedia-style APIs, drip-feed uses:
    // - quantity = TOTAL quantity (not per-run)
    // - runs + interval
    let quantityToSend = order.quantity
    let quantityPerRun = 0
    
    if (isDripFeed) {
      quantityPerRun =
        typeof order.drip_quantity_per_run === 'number' && order.drip_quantity_per_run > 0
          ? order.drip_quantity_per_run
          : Math.floor(order.quantity / order.drip_runs)

      if (quantityPerRun < 1) {
        await supabase
          .from('orders')
          .update({ status: 'failed', error_message: 'Invalid drip-feed: quantity per run must be at least 1' })
          .eq('id', order_id)
        return okError('Invalid drip-feed: quantity per run must be at least 1')
      }

      // CRITICAL: Validate quantity per run meets service minimum
      // Many providers have minimum order requirements (e.g., 200)
      const serviceMinQuantity = service.min_quantity || 100
      if (quantityPerRun < serviceMinQuantity) {
        const errorMsg = `Drip-feed quantity per run (${quantityPerRun}) is less than service minimum (${serviceMinQuantity}). Please increase quantity per run.`
        await supabase
          .from('orders')
          .update({ status: 'failed', error_message: errorMsg })
          .eq('id', order_id)
        return okError(errorMsg)
      }

      // Rounding policy: round down by using only full runs * quantityPerRun
      const effectiveTotal = quantityPerRun * order.drip_runs
      if (effectiveTotal < 1) {
        await supabase
          .from('orders')
          .update({ status: 'failed', error_message: 'Invalid drip-feed: effective total quantity must be at least 1' })
          .eq('id', order_id)
        return okError('Invalid drip-feed: effective total quantity must be at least 1')
      }
      quantityToSend = effectiveTotal
    }

    if (!service?.provider_service_id) {
      await supabase
        .from('orders')
        .update({ status: 'failed', error_message: 'Provider service mapping is missing for this service' })
        .eq('id', order_id)

      return okError('Provider service mapping is missing for this service')
    }

    // Build provider API payload
    // For drip-feed orders, we send runs + interval to provider API (Provider Drip-Feed Mode)
    // Provider will handle the scheduling and deliver in runs
    // IMPORTANT: Provider expects quantity = PER RUN quantity, not total!
    // Provider calculates: quantity_per_run × runs = total delivered
    
    const quantityForProvider = isDripFeed ? quantityPerRun : quantityToSend
    
    const providerPayload = new URLSearchParams({
      key: provider.api_key,
      action: 'add',
      service: service.provider_service_id,
      link: order.link,
      quantity: quantityForProvider.toString(), // For drip-feed: per-run quantity, provider multiplies by runs
    })

    let intervalInMinutes = 0
    
    // Validate and add drip feed parameters to provider payload
    if (isDripFeed) {
      intervalInMinutes = convertIntervalToMinutes(order.drip_interval!, order.drip_interval_unit)
      
      if (order.drip_runs! < 1) {
        await supabase
          .from('orders')
          .update({ status: 'failed', error_message: 'Invalid drip-feed: runs must be at least 1' })
          .eq('id', order_id)
        return okError('Invalid drip-feed: runs must be at least 1')
      }
      
      if (intervalInMinutes < 1) {
        await supabase
          .from('orders')
          .update({ status: 'failed', error_message: 'Invalid drip-feed: interval must be at least 1 minute' })
          .eq('id', order_id)
        return okError('Invalid drip-feed: interval must be at least 1 minute')
      }

      // PROVIDER DRIP-FEED MODE: Send runs and interval to provider API
      // Provider will handle the scheduling internally
      // Provider receives: quantity (per run) × runs = total delivery
      providerPayload.append('runs', order.drip_runs!.toString())
      providerPayload.append('interval', intervalInMinutes.toString())

      console.log(
        `Drip-feed order (provider-scheduled): quantity_per_run=${quantityPerRun}, runs=${order.drip_runs}, interval=${intervalInMinutes} minutes, total_will_be=${quantityPerRun * order.drip_runs!}`
      )
    }

    console.log(`Calling provider API: ${provider.api_url}`)
    console.log(
      `Request payload (excluding API key): action=add, service=${service.provider_service_id}, link=${order.link}, quantity=${quantityForProvider}${isDripFeed ? `, runs=${order.drip_runs}, interval=${intervalInMinutes} (per-run mode)` : ''}`
    )

    let providerData: ProviderResponse
    try {
      const providerResponse = await fetch(provider.api_url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: providerPayload.toString(),
      })

      providerData = await providerResponse.json()
      console.log('Provider response:', providerData)
    } catch (fetchError) {
      console.error('Provider API call failed:', fetchError)
      await supabase
        .from('orders')
        .update({ status: 'failed', error_message: 'Failed to contact provider. Please try again.' })
        .eq('id', order_id)
      return okError('Failed to contact provider. Please try again.')
    }

    // Handle error responses (providers use different formats)
    const errorMessage = providerData.error || 
      (providerData.status === 'fail' ? providerData.message : null);
    
    if (errorMessage) {
      console.error(`Provider error for order ${order_id}: ${errorMessage}`)
      
      await supabase
        .from('orders')
        .update({ 
          status: 'failed', 
          error_message: errorMessage 
        })
        .eq('id', order_id)

      // AUTO-REFUND: Restore wallet balance when provider fails
      const { data: wallet } = await supabase
        .from('wallets')
        .select('balance, total_spent')
        .eq('user_id', order.user_id)
        .single()

      if (wallet) {
        const refundedBalance = Number(wallet.balance) + Number(order.price)
        const adjustedSpent = Math.max(0, Number(wallet.total_spent) - Number(order.price))
        
        await supabase
          .from('wallets')
          .update({
            balance: refundedBalance,
            total_spent: adjustedSpent,
            updated_at: new Date().toISOString(),
          })
          .eq('user_id', order.user_id)

        // Record refund transaction
        await supabase
          .from('transactions')
          .insert({
            user_id: order.user_id,
            type: 'refund',
            amount: order.price,
            balance_after: refundedBalance,
            order_id: order_id,
            description: `Auto-refund: ${errorMessage}`,
            status: 'completed',
          })

        console.log(`Auto-refunded $${order.price} for order ${order_id}`)
      }

      // Log failed drip run attempt
      if (isDripFeed) {
        await supabase.from('drip_run_logs').insert({
          order_id: order_id,
          run_number: 1,
          quantity_sent: 0,
          status: 'failed',
          provider_response: providerData,
          error_message: errorMessage,
          started_at: new Date().toISOString(),
          completed_at: new Date().toISOString(),
        })
      }

      return okError(`Provider: ${errorMessage}`)
    }

    if (providerData.order) {
      // Update order with provider order ID and set to processing
      await supabase
        .from('orders')
        .update({ 
          status: 'processing',
          provider_order_id: providerData.order.toString(),
          error_message: null
        })
        .eq('id', order_id)

      // Log drip run as single entry (provider handles all runs internally)
      if (isDripFeed && order.drip_runs) {
        // In PROVIDER DRIP-FEED MODE, we just log one entry showing the full order was sent
        // Provider will handle the scheduling internally
        const totalQuantity = quantityPerRun * order.drip_runs
        const { error: logError } = await supabase.from('drip_run_logs').insert({
          order_id: order_id,
          run_number: 1,
          quantity_sent: totalQuantity,
          status: 'completed',
          provider_response: providerData,
          started_at: new Date().toISOString(),
          completed_at: new Date().toISOString(),
        })
        
        if (logError) {
          console.error('Error inserting drip run log:', logError)
        } else {
          console.log(`Drip-feed order ${order_id} sent to provider: quantity_per_run=${quantityPerRun}, runs=${order.drip_runs}, interval=${intervalInMinutes}min. Provider will handle scheduling.`)
        }
      }

      // Create referral earning automatically (10% commission to referrer)
      try {
        const { error: refError } = await supabase.rpc('create_referral_earning', {
          p_order_id: order_id,
          p_user_id: order.user_id,
          p_order_amount: order.price
        })
        
        if (refError) {
          console.error('Error creating referral earning:', refError)
        } else {
          console.log(`Referral earning check completed for order ${order_id}`)
        }
      } catch (refErr) {
        console.error('Referral earning creation failed:', refErr)
      }

      console.log(`Order ${order_id} successfully sent to provider. Provider order ID: ${providerData.order}`)

      return new Response(
        JSON.stringify({ 
          success: true, 
          provider_order_id: providerData.order 
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return okError('Unexpected provider response - no order ID returned')

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('Error processing order:', error)
    return okError(errorMessage)
  }
})
