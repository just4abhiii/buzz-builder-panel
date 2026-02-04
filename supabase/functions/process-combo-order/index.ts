import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface ServiceOrderItem {
  service_id: string;
  engagement_type: string;
  quantity: number;
  price: number;
  drip_qty_per_run: number;
  drip_interval: number;
  drip_interval_unit: string;
}

interface ComboOrderRequest {
  user_id: string;
  combo_service_id: string;
  link: string;
  base_quantity: number;
  total_price: number;
  service_items: ServiceOrderItem[];
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const body: ComboOrderRequest = await req.json();
    const { user_id, combo_service_id, link, base_quantity, total_price, service_items } = body;

    console.log(`[process-combo-order] Processing combo order for user ${user_id}`);
    console.log(`[process-combo-order] Service items: ${service_items.length}, Total price: ${total_price}`);

    // 1. Validate wallet balance
    const { data: wallet, error: walletError } = await supabase
      .from("wallets")
      .select("balance, total_spent")
      .eq("user_id", user_id)
      .single();

    if (walletError || !wallet) {
      console.error("[process-combo-order] Wallet not found:", walletError);
      return new Response(
        JSON.stringify({ success: false, error: "Wallet not found" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
      );
    }

    if (wallet.balance < total_price) {
      console.error("[process-combo-order] Insufficient balance:", wallet.balance, "< ", total_price);
      return new Response(
        JSON.stringify({ success: false, error: "Insufficient balance" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
      );
    }

    // 2. Deduct from wallet
    const newBalance = wallet.balance - total_price;
    const newTotalSpent = (wallet.total_spent || 0) + total_price;

    const { error: updateWalletError } = await supabase
      .from("wallets")
      .update({
        balance: newBalance,
        total_spent: newTotalSpent,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", user_id);

    if (updateWalletError) {
      console.error("[process-combo-order] Failed to update wallet:", updateWalletError);
      return new Response(
        JSON.stringify({ success: false, error: "Failed to deduct balance" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
      );
    }

    // 3. Create combo order record
    const { data: comboOrder, error: comboOrderError } = await supabase
      .from("combo_orders")
      .insert({
        user_id,
        combo_service_id,
        link,
        base_quantity,
        total_price,
        status: "processing",
      })
      .select()
      .single();

    if (comboOrderError) {
      console.error("[process-combo-order] Failed to create combo order:", comboOrderError);
      // Rollback wallet
      await supabase
        .from("wallets")
        .update({ balance: wallet.balance, total_spent: wallet.total_spent })
        .eq("user_id", user_id);
      return new Response(
        JSON.stringify({ success: false, error: "Failed to create combo order" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
      );
    }

    console.log(`[process-combo-order] Created combo order: ${comboOrder.id}`);

    // 4. Create individual orders for each service
    const createdOrders: { order_id: string; engagement_type: string; quantity: number }[] = [];
    const failedItems: { engagement_type: string; error: string }[] = [];

    // Fetch services to get min_quantity for each
    const serviceIds = service_items.map(item => item.service_id);
    const { data: servicesData } = await supabase
      .from("services")
      .select("id, min_quantity, drip_feed_enabled")
      .in("id", serviceIds);

    const serviceMap = new Map(servicesData?.map(s => [s.id, s]) || []);

    for (const item of service_items) {
      try {
        const serviceInfo = serviceMap.get(item.service_id);
        const minQuantity = serviceInfo?.min_quantity || 100;
        const dripFeedEnabled = serviceInfo?.drip_feed_enabled ?? true;
        
        // SMART DRIP LOGIC:
        // - If quantity <= minQuantity OR drip_qty_per_run <= minQuantity → Direct order
        // - If quantity > minQuantity AND drip enabled → Drip-feed order
        const shouldDrip = dripFeedEnabled && 
          item.quantity > minQuantity && 
          item.drip_qty_per_run >= minQuantity;

        let runs = 1;
        let effectiveQty = item.quantity;
        let perRunQty = item.quantity;

        if (shouldDrip) {
          // Calculate runs from quantity and per-run amount
          runs = Math.max(1, Math.floor(item.quantity / item.drip_qty_per_run));
          effectiveQty = runs * item.drip_qty_per_run;
          perRunQty = item.drip_qty_per_run;
        } else {
          // Direct order - ensure quantity meets minimum
          effectiveQty = Math.max(item.quantity, minQuantity);
          runs = 1;
          perRunQty = effectiveQty;
        }

        console.log(`[process-combo-order] ${item.engagement_type}: qty=${item.quantity}, min=${minQuantity}, shouldDrip=${shouldDrip}, runs=${runs}, perRun=${perRunQty}`);

        // Create order in orders table
        const { data: order, error: orderError } = await supabase
          .from("orders")
          .insert({
            user_id,
            service_id: item.service_id,
            link,
            quantity: effectiveQty,
            price: item.price,
            status: "processing",
            remains: effectiveQty,
            is_drip_feed: shouldDrip,
            drip_runs: runs,
            drip_interval: shouldDrip ? item.drip_interval : null,
            drip_interval_unit: shouldDrip ? item.drip_interval_unit : null,
            drip_quantity_per_run: perRunQty,
          })
          .select()
          .single();

        if (orderError) {
          console.error(`[process-combo-order] Failed to create order for ${item.engagement_type}:`, orderError);
          failedItems.push({ engagement_type: item.engagement_type, error: orderError.message });
          continue;
        }

        console.log(`[process-combo-order] Created order ${order.order_number} for ${item.engagement_type}`);

        // Link to combo order
        await supabase.from("combo_order_items").insert({
          combo_order_id: comboOrder.id,
          order_id: order.id,
          engagement_type: item.engagement_type,
          quantity: effectiveQty,
        });

        // Create transaction record (fire and forget)
        supabase
          .from("transactions")
          .insert({
            user_id,
            type: "order",
            amount: -item.price,
            balance_after: newBalance,
            order_id: order.id,
            description: `Combo Order #${comboOrder.combo_order_number} - ${item.engagement_type}`,
            status: "completed",
          })
          .then(() => {});

        // Call process-order to send to provider (fire and forget)
        supabase.functions
          .invoke("process-order", {
            body: { order_id: order.id },
          })
          .catch((err) => {
            console.error(`[process-combo-order] process-order failed for ${order.id}:`, err);
          });

        createdOrders.push({
          order_id: order.id,
          engagement_type: item.engagement_type,
          quantity: effectiveQty,
        });
      } catch (err) {
        console.error(`[process-combo-order] Error processing ${item.engagement_type}:`, err);
        failedItems.push({
          engagement_type: item.engagement_type,
          error: err instanceof Error ? err.message : "Unknown error",
        });
      }
    }

    // 5. Update combo order status based on results
    const finalStatus =
      createdOrders.length === service_items.length
        ? "processing"
        : createdOrders.length > 0
        ? "partial"
        : "failed";

    await supabase
      .from("combo_orders")
      .update({ status: finalStatus, updated_at: new Date().toISOString() })
      .eq("id", comboOrder.id);

    console.log(`[process-combo-order] Completed. Created ${createdOrders.length}/${service_items.length} orders`);

    return new Response(
      JSON.stringify({
        success: true,
        combo_order_id: comboOrder.id,
        combo_order_number: comboOrder.combo_order_number,
        orders_count: createdOrders.length,
        created_orders: createdOrders,
        failed_items: failedItems,
        status: finalStatus,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (error) {
    console.error("[process-combo-order] Unexpected error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  }
});
