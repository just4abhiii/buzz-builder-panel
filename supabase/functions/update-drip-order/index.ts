import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const isActiveLinkError = (msg?: string) => {
  if (!msg) return false
  const m = msg.toLowerCase()
  return (
    m.includes('active order with this link') ||
    m.includes('active order') && m.includes('this link')
  )
}

interface ProviderResponse {
  order?: string | number;
  cancel?: boolean;
  error?: string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { 
      order_id, 
      drip_runs, 
      drip_interval, 
      drip_interval_unit,
      drip_quantity_per_run 
    } = await req.json()

    if (!order_id) {
      return new Response(
        JSON.stringify({ error: 'order_id is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const authHeader = req.headers.get('authorization')
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Authorization required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const supabaseUser = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    )

    const { data: { user }, error: userError } = await supabaseUser.auth.getUser()
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid authorization' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Fetch order with service and provider details
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .select(`
        *,
        services (
          name,
          price,
          provider_id,
          provider_service_id,
          providers (
            id,
            api_url,
            api_key,
            is_active
          )
        )
      `)
      .eq('id', order_id)
      .eq('user_id', user.id)
      .maybeSingle()

    if (orderError) {
      console.error('Error fetching order:', orderError)
      return new Response(
        JSON.stringify({ error: 'Failed to fetch order' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (!order) {
      return new Response(
        JSON.stringify({ error: 'Order not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Check if order can be edited
    const canEdit = order.status === 'pending' || 
      (order.status === 'processing' && (order.start_count === 0 || order.start_count === null))

    if (!canEdit) {
      return new Response(
        JSON.stringify({ error: 'Order has already started and cannot be edited' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const provider = order.services?.providers
    if (!provider || !provider.is_active) {
      return new Response(
        JSON.stringify({ error: 'No active provider configured' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const service = order.services
    if (!service?.provider_service_id) {
      return new Response(
        JSON.stringify({ error: 'Service not properly configured' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log(`[update-drip-order] Processing update for order ${order_id}`)
    console.log(`[update-drip-order] Old provider_order_id: ${order.provider_order_id}`)
    console.log(`[update-drip-order] New settings: runs=${drip_runs}, interval=${drip_interval} ${drip_interval_unit}, qty_per_run=${drip_quantity_per_run}`)

    // Step 1: Cancel old order at provider (if it exists)
    if (order.provider_order_id) {
      console.log(`[update-drip-order] Cancelling old order at provider...`)
      
      const cancelPayload = new URLSearchParams({
        key: provider.api_key,
        action: 'cancel',
        order: order.provider_order_id,
      })

      try {
        const cancelResponse = await fetch(provider.api_url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: cancelPayload.toString(),
        })

        const cancelData: ProviderResponse = await cancelResponse.json()
        console.log(`[update-drip-order] Cancel response:`, cancelData)
        
        // Check if cancel was successful
        const cancelSuccess = cancelData.cancel === true || 
          cancelData.error?.toLowerCase().includes('already cancelled') ||
          cancelData.error?.toLowerCase().includes('already completed')
        
        if (!cancelSuccess && cancelData.error) {
          // Provider did NOT allow cancellation - cannot proceed
          console.error(`[update-drip-order] Cancel failed: ${cancelData.error}`)
          return new Response(
            JSON.stringify({ 
              error: `Cannot edit order: Provider says "${cancelData.error}". Please wait for the current order to complete or try again later.` 
            }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }
        
        console.log(`[update-drip-order] Old order cancelled or already finished`)
      } catch (cancelError) {
        console.error(`[update-drip-order] Cancel network error:`, cancelError)
        return new Response(
          JSON.stringify({ error: 'Failed to contact provider for cancellation. Please try again.' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
    }

    // Step 2: Calculate new order details
    const newRuns = drip_runs || order.drip_runs || 1
    const newInterval = drip_interval || order.drip_interval || 30
    const newIntervalUnit = drip_interval_unit || order.drip_interval_unit || 'minutes'
    const newQtyPerRun = drip_quantity_per_run || order.drip_quantity_per_run || Math.floor(order.quantity / newRuns)
    
    // Convert interval to minutes for provider
    let intervalInMinutes = newInterval
    if (newIntervalUnit === 'hours') {
      intervalInMinutes = newInterval * 60
    } else if (newIntervalUnit === 'days') {
      intervalInMinutes = newInterval * 1440
    }

    console.log(`[update-drip-order] New order: qty_per_run=${newQtyPerRun}, runs=${newRuns}, interval=${intervalInMinutes}min`)

    // Step 3: Submit new order to provider
    const providerPayload = new URLSearchParams({
      key: provider.api_key,
      action: 'add',
      service: service.provider_service_id,
      link: order.link,
      quantity: newQtyPerRun.toString(),
      runs: newRuns.toString(),
      interval: intervalInMinutes.toString(),
    })

    console.log(`[update-drip-order] Submitting new order to provider...`)
    console.log(`[update-drip-order] Payload: quantity=${newQtyPerRun}, runs=${newRuns}, interval=${intervalInMinutes}`)

    // Some providers keep the order "active" for a short time even after a successful cancel.
    // Retry a couple times to avoid a hard failure on immediate replacement.
    let providerData: ProviderResponse | null = null
    let lastProviderText = ''
    for (let attempt = 0; attempt < 3; attempt++) {
      const providerResponse = await fetch(provider.api_url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: providerPayload.toString(),
      })

      lastProviderText = await providerResponse.text()
      console.log(`[update-drip-order] Provider response: ${lastProviderText}`)

      try {
        providerData = JSON.parse(lastProviderText)
      } catch {
        console.error(`[update-drip-order] Failed to parse provider response`)
        return new Response(
          JSON.stringify({ error: 'Invalid provider response' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      if (!providerData?.error) break

      // If the provider still sees the link as active, wait a bit and retry.
      if (isActiveLinkError(providerData.error) && attempt < 2) {
        const waitMs = attempt === 0 ? 1500 : 3500
        console.log(
          `[update-drip-order] Provider still reports active-link; retrying in ${waitMs}ms (attempt ${attempt + 2}/3)`
        )
        await sleep(waitMs)
        continue
      }

      console.error(`[update-drip-order] Provider error: ${providerData.error}`)
      return new Response(
        JSON.stringify({ error: `Provider error: ${providerData.error}` }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (providerData?.error) {
      // Final attempt still failing with active-link (most common cause: provider cancellation is delayed)
      if (isActiveLinkError(providerData.error)) {
        return new Response(
          JSON.stringify({
            error:
              'Provider still considers this link active right now (even after cancel). Please wait 2–5 minutes and try editing again.',
          }),
          { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }

      console.error(`[update-drip-order] Provider error: ${providerData.error}`)
      return new Response(
        JSON.stringify({ error: `Provider error: ${providerData.error}` }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const newProviderOrderId = providerData?.order?.toString()
    if (!newProviderOrderId) {
      return new Response(
        JSON.stringify({ error: 'Provider did not return order ID' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log(`[update-drip-order] New provider order ID: ${newProviderOrderId}`)

    // Step 4: Update local order record
    const newTotalQuantity = newQtyPerRun * newRuns
    
    const { error: updateError } = await supabaseAdmin
      .from('orders')
      .update({
        provider_order_id: newProviderOrderId,
        is_drip_feed: true,
        drip_runs: newRuns,
        drip_interval: newInterval,
        drip_interval_unit: newIntervalUnit,
        drip_quantity_per_run: newQtyPerRun,
        quantity: newTotalQuantity,
        remains: newTotalQuantity,
        status: 'processing',
        start_count: 0,
        error_message: null,
      })
      .eq('id', order_id)

    if (updateError) {
      console.error(`[update-drip-order] Failed to update order:`, updateError)
      return new Response(
        JSON.stringify({ error: 'Failed to update order record' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Step 5: Create new drip run log entry
    await supabaseAdmin
      .from('drip_run_logs')
      .insert({
        order_id: order_id,
        run_number: 1,
        quantity_sent: newQtyPerRun,
        status: 'completed',
        started_at: new Date().toISOString(),
        completed_at: new Date().toISOString(),
        provider_response: {
          action: 'add',
          provider_order_id: newProviderOrderId,
          quantity_per_run: newQtyPerRun,
          total_runs: newRuns,
          interval_minutes: intervalInMinutes,
          note: 'Updated drip-feed order - provider handles scheduling'
        }
      })

    console.log(`[update-drip-order] Order ${order_id} updated successfully!`)

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Drip-feed order updated successfully',
        provider_order_id: newProviderOrderId,
        old_cancelled: true,
        new_settings: {
          quantity_per_run: newQtyPerRun,
          runs: newRuns,
          interval: newInterval,
          interval_unit: newIntervalUnit,
          total_quantity: newTotalQuantity
        }
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('[update-drip-order] Error:', error)
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
