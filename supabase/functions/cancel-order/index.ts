import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
}

// Helper to return business/provider errors as 200 OK with { success: false, error }
// This prevents the frontend from crashing on non-2xx responses
const okError = (error: string) =>
  new Response(
    JSON.stringify({ success: false, error }),
    { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )

interface ProviderResponse {
  cancel?: boolean;
  error?: string;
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

    // Get authorization header for user verification
    const authHeader = req.headers.get('authorization')
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Authorization required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Create Supabase clients
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const supabaseUser = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    )

    // Get user from token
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
      .eq('user_id', user.id) // Ensure user owns this order
      .maybeSingle()

    if (orderError) {
      console.error('Error fetching order:', orderError)
      return okError('Failed to fetch order')
    }

    if (!order) {
      return okError('Order not found or you do not have permission to cancel it')
    }

    // Check if order is eligible for cancellation
    if (!['pending', 'processing'].includes(order.status)) {
      return okError(`Cannot cancel order with status: ${order.status}. Only pending or processing orders can be cancelled.`)
    }

    // If order hasn't been sent to provider yet, cancel locally with full refund
    if (!order.provider_order_id) {
      await supabaseAdmin
        .from('orders')
        .update({ 
          status: 'cancelled',
          error_message: 'Cancelled by user before processing'
        })
        .eq('id', order_id)

      // Refund full amount to wallet
      const { data: wallet } = await supabaseAdmin
        .from('wallets')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (wallet) {
        const newBalance = Number(wallet.balance) + Number(order.price)
        await supabaseAdmin
          .from('wallets')
          .update({ 
            balance: newBalance,
            total_spent: Math.max(0, Number(wallet.total_spent) - Number(order.price))
          })
          .eq('user_id', user.id)

        // Create refund transaction
        await supabaseAdmin
          .from('transactions')
          .insert({
            user_id: user.id,
            type: 'refund',
            amount: order.price,
            balance_after: newBalance,
            status: 'completed',
            order_id: order_id,
            description: `Full refund for cancelled order #${order_id.slice(0, 8)}`
          })
      }

      console.log(`Order ${order_id} cancelled locally (not yet sent to provider). Full refund: $${order.price}`)

      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Order cancelled and fully refunded',
          refunded: Number(order.price)
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const provider = order.services?.providers
    if (!provider || !provider.is_active) {
      return okError('No active provider configured for this service')
    }

    console.log(`Requesting cancellation for order ${order_id} (provider order: ${order.provider_order_id}) with provider ${provider.id}`)

    // Call provider API for cancellation
    const providerPayload = new URLSearchParams({
      key: provider.api_key,
      action: 'cancel',
      order: order.provider_order_id,
    })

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
      console.log('Provider cancel response:', providerData)
    } catch (fetchError) {
      console.error('Provider API call failed:', fetchError)
      return okError('Failed to contact provider. Please try again later.')
    }

    if (providerData.error) {
      // Provider returned an error - show it to user gracefully
      // Common errors: "Cancel unavailable", "Order is already completed", etc.
      return okError(`Provider: ${providerData.error}`)
    }

    if (providerData.cancel) {
      // Update order status to cancelled
      await supabaseAdmin
        .from('orders')
        .update({ 
          status: 'cancelled',
          error_message: 'Cancelled by user'
        })
        .eq('id', order_id)

      // Calculate proportional refund based on remains vs quantity
      // If order.remains is null/0, we assume nothing was delivered yet
      const remains = order.remains ?? order.quantity
      const remainsRatio = remains / order.quantity
      const refundAmount = Number(order.price) * remainsRatio

      if (refundAmount > 0) {
        const { data: wallet } = await supabaseAdmin
          .from('wallets')
          .select('*')
          .eq('user_id', user.id)
          .single()

        if (wallet) {
          const newBalance = Number(wallet.balance) + refundAmount
          await supabaseAdmin
            .from('wallets')
            .update({ 
              balance: newBalance,
              total_spent: Math.max(0, Number(wallet.total_spent) - refundAmount)
            })
            .eq('user_id', user.id)

          // Create refund transaction
          const refundType = remainsRatio < 1 ? 'Partial refund' : 'Full refund'
          await supabaseAdmin
            .from('transactions')
            .insert({
              user_id: user.id,
              type: 'refund',
              amount: refundAmount,
              balance_after: newBalance,
              status: 'completed',
              order_id: order_id,
              description: `${refundType} for cancelled order #${order_id.slice(0, 8)} (${Math.round(remainsRatio * 100)}% remaining)`
            })
        }
      }

      console.log(`Order ${order_id} cancelled successfully. Refunded: $${refundAmount.toFixed(2)} (${Math.round(remainsRatio * 100)}% of order)`)

      return new Response(
        JSON.stringify({ 
          success: true, 
          message: refundAmount > 0 
            ? `Order cancelled! $${refundAmount.toFixed(2)} refunded to wallet.`
            : 'Order cancelled successfully (no refund - order was fully delivered)',
          refunded: refundAmount
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return okError('Provider did not confirm cancellation. Please try again or contact support.')

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('Error cancelling order:', error)
    return okError(errorMessage)
  }
})
