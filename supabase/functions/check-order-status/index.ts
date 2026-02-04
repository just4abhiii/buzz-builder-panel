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

interface ProviderStatusResponse {
  status?: string;
  start_count?: number;
  remains?: number;
  charge?: number;
  error?: string;
  runs?: string;           // Drip-feed completed runs count
  orders?: string[];       // Individual run order IDs
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const { order_id } = await req.json()

    // Create Supabase client with service role for full access
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // If order_id is provided, check single order; otherwise check all pending orders
    let ordersToCheck = []

    if (order_id) {
      const { data: order, error } = await supabase
        .from('orders')
        .select(`
          *,
          services (
            provider_id,
            providers (
              api_url,
              api_key,
              is_active
            )
          )
        `)
        .eq('id', order_id)
        .maybeSingle()

      if (error) {
        console.error('Error fetching order:', error)
        return okError('Failed to fetch order')
      }
      
      if (!order) {
        return okError('Order not found')
      }
      ordersToCheck = [order]
    } else {
      // Get all orders that need status checking
      const { data: orders, error } = await supabase
        .from('orders')
        .select(`
          *,
          services (
            provider_id,
            providers (
              api_url,
              api_key,
              is_active
            )
          )
        `)
        .in('status', ['processing', 'pending'])
        .not('provider_order_id', 'is', null)
        .limit(100)

      if (error) {
        console.error('Error fetching orders:', error)
        return okError('Failed to fetch orders')
      }
      ordersToCheck = orders || []
    }

    console.log(`Checking status for ${ordersToCheck.length} orders`)

    const results = []

    for (const order of ordersToCheck) {
      const provider = order.services?.providers

      if (!provider || !provider.is_active || !order.provider_order_id) {
        results.push({ order_id: order.id, skipped: true, reason: 'No provider or order ID' })
        continue
      }

      try {
        // Call provider API to check status
        const providerPayload = new URLSearchParams({
          key: provider.api_key,
          action: 'status',
          order: order.provider_order_id,
        })

        const providerResponse = await fetch(provider.api_url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: providerPayload.toString(),
        })

        const providerData: ProviderStatusResponse = await providerResponse.json()
        console.log(`Order ${order.id} provider status:`, providerData)

        if (providerData.error) {
          results.push({ order_id: order.id, error: providerData.error })
          continue
        }

        // Map provider status to our status
        let newStatus = order.status
        if (providerData.status) {
          const statusMap: Record<string, string> = {
            'Pending': 'pending',
            'In progress': 'processing',
            'Processing': 'processing',
            'Active': 'processing',      // Drip-feed orders use "Active"
            'Completed': 'completed',
            'Partial': 'partial',
            'Canceled': 'cancelled',
            'Cancelled': 'cancelled',
            'Failed': 'failed',
            'Refunded': 'cancelled',
          }
          newStatus = statusMap[providerData.status] || order.status
        }

        // Update order with new status and counts
        const updateData: Record<string, unknown> = {
          status: newStatus,
        }

        // Handle drip-feed orders specially - calculate progress from runs
        if (order.is_drip_feed && providerData.runs) {
          const completedRuns = parseInt(providerData.runs) || 0;
          const deliveredQty = completedRuns * (order.drip_quantity_per_run || 0);
          
          updateData.start_count = deliveredQty;
          updateData.remains = order.quantity - deliveredQty;
          
          // If all runs completed, mark as completed
          if (completedRuns >= (order.drip_runs || 0)) {
            updateData.status = 'completed';
          }
          
          console.log(`Drip order ${order.id}: ${completedRuns}/${order.drip_runs} runs, delivered: ${deliveredQty}`)
        } else {
          // Standard order - use provider's start_count and remains
          if (providerData.start_count !== undefined) {
            updateData.start_count = providerData.start_count
          }
          if (providerData.remains !== undefined) {
            updateData.remains = providerData.remains
          }
        }

        await supabase
          .from('orders')
          .update(updateData)
          .eq('id', order.id)

        results.push({ 
          order_id: order.id, 
          status: newStatus,
          start_count: providerData.start_count,
          remains: providerData.remains
        })

      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error'
        console.error(`Error checking order ${order.id}:`, err)
        results.push({ order_id: order.id, error: errorMessage })
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        checked: results.length,
        results 
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('Error checking order status:', error)
    return okError(errorMessage)
  }
})
