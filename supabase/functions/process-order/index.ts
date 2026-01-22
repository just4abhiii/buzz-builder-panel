import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface ProviderResponse {
  order?: string | number;
  error?: string;
  status?: string;
  message?: string;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const { order_id } = await req.json()

    if (!order_id) {
      return new Response(
        JSON.stringify({ error: 'order_id is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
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

    // Check if order is already processed
    if (order.provider_order_id) {
      return new Response(
        JSON.stringify({ error: 'Order already processed', provider_order_id: order.provider_order_id }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const service = order.services
    const provider = service?.providers

    if (!provider || !provider.is_active) {
      // Update order as failed if no provider configured
      await supabase
        .from('orders')
        .update({ 
          status: 'failed', 
          error_message: 'No active provider configured for this service' 
        })
        .eq('id', order_id)

      return new Response(
        JSON.stringify({ error: 'No active provider configured' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log(`Processing order ${order_id} with provider ${provider.id}`)

    // Call provider API (standard SMM panel API format)
    const providerPayload = new URLSearchParams({
      key: provider.api_key,
      action: 'add',
      service: service.provider_service_id || '',
      link: order.link,
      quantity: order.quantity.toString(),
    })

    // Add drip feed parameters if enabled
    if (order.is_drip_feed && order.drip_runs && order.drip_interval) {
      providerPayload.append('runs', order.drip_runs.toString())
      providerPayload.append('interval', order.drip_interval.toString())
    }

    console.log(`Calling provider API: ${provider.api_url}`)

    const providerResponse = await fetch(provider.api_url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: providerPayload.toString(),
    })

    const providerData: ProviderResponse = await providerResponse.json()
    console.log('Provider response:', providerData)

    // Handle error responses (providers use different formats)
    const errorMessage = providerData.error || 
      (providerData.status === 'fail' ? providerData.message : null);
    
    if (errorMessage) {
      // Update order as failed
      await supabase
        .from('orders')
        .update({ 
          status: 'failed', 
          error_message: errorMessage 
        })
        .eq('id', order_id)

      return new Response(
        JSON.stringify({ error: errorMessage }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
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

      console.log(`Order ${order_id} successfully sent to provider. Provider order ID: ${providerData.order}`)

      return new Response(
        JSON.stringify({ 
          success: true, 
          provider_order_id: providerData.order 
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ error: 'Unexpected provider response' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('Error processing order:', error)
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
