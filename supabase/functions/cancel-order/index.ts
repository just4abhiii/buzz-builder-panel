import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
}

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
      return new Response(
        JSON.stringify({ error: 'order_id is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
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

    // Check if order is eligible for cancellation
    if (!['pending', 'processing'].includes(order.status)) {
      return new Response(
        JSON.stringify({
          success: false,
          error: `Cannot cancel order with status: ${order.status}`,
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // If order hasn't been sent to provider yet, cancel locally
    if (!order.provider_order_id) {
      await supabaseAdmin
        .from('orders')
        .update({ 
          status: 'cancelled',
          error_message: 'Cancelled by user before processing'
        })
        .eq('id', order_id)

      // Refund to wallet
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
            total_spent: Number(wallet.total_spent) - Number(order.price)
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
            description: `Refund for cancelled order #${order_id.slice(0, 8)}`
          })
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Order cancelled and refunded',
          refunded: order.price
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const provider = order.services?.providers
    if (!provider || !provider.is_active) {
      return new Response(
        JSON.stringify({ error: 'No active provider configured' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log(`Requesting cancellation for order ${order_id} with provider ${provider.id}`)

    // Call provider API for cancellation
    const providerPayload = new URLSearchParams({
      key: provider.api_key,
      action: 'cancel',
      order: order.provider_order_id,
    })

    const providerResponse = await fetch(provider.api_url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: providerPayload.toString(),
    })

    const providerData: ProviderResponse = await providerResponse.json()
    console.log('Provider cancel response:', providerData)

    if (providerData.error) {
      return new Response(
        JSON.stringify({
          success: false,
          error: providerData.error,
        }),
        // IMPORTANT: return 200 so client receives structured error (avoids non-2xx invoke error)
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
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

      // Calculate refund based on remains
      const remainsRatio = order.remains / order.quantity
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
              total_spent: Number(wallet.total_spent) - refundAmount
            })
            .eq('user_id', user.id)

          // Create refund transaction
          await supabaseAdmin
            .from('transactions')
            .insert({
              user_id: user.id,
              type: 'refund',
              amount: refundAmount,
              balance_after: newBalance,
              status: 'completed',
              order_id: order_id,
              description: `Partial refund for cancelled order #${order_id.slice(0, 8)}`
            })
        }
      }

      console.log(`Order ${order_id} cancelled. Refunded: $${refundAmount.toFixed(2)}`)

      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Order cancelled successfully',
          refunded: refundAmount
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({
        success: false,
        error: 'Provider did not confirm cancellation',
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('Error cancelling order:', error)
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
