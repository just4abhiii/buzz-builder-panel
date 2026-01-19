import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ApiRequest {
  key: string;
  action: string;
  service?: number;
  link?: string;
  quantity?: number;
  runs?: number;
  interval?: number;
  order?: number;
}

Deno.serve(async (req) => {
  // Handle CORS
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Parse request body
    let body: ApiRequest;
    try {
      if (req.method === "POST") {
        const contentType = req.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
          body = await req.json();
        } else {
          // Handle form data
          const formData = await req.formData();
          body = Object.fromEntries(formData) as unknown as ApiRequest;
        }
      } else {
        const url = new URL(req.url);
        body = Object.fromEntries(url.searchParams) as unknown as ApiRequest;
      }
    } catch {
      return new Response(
        JSON.stringify({ error: "Invalid request body" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { key, action } = body;

    if (!key) {
      return new Response(
        JSON.stringify({ error: "API key is required" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!action) {
      return new Response(
        JSON.stringify({ error: "Action is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate API key and get user
    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("user_id, email")
      .eq("api_key", key)
      .single();

    if (profileError || !profile) {
      return new Response(
        JSON.stringify({ error: "Invalid API key" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = profile.user_id;

    // Handle different actions
    switch (action) {
      case "services": {
        const { data: services, error } = await supabaseAdmin
          .from("services")
          .select("id, name, category, price, min_quantity, max_quantity, drip_feed_enabled")
          .eq("is_active", true)
          .order("category");

        if (error) throw error;

        const formattedServices = services.map((s, index) => ({
          service: index + 1,
          service_id: s.id,
          name: s.name,
          category: s.category,
          rate: s.price.toString(),
          min: s.min_quantity,
          max: s.max_quantity,
          dripfeed: s.drip_feed_enabled,
        }));

        return new Response(
          JSON.stringify(formattedServices),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "balance": {
        const { data: wallet, error } = await supabaseAdmin
          .from("wallets")
          .select("balance")
          .eq("user_id", userId)
          .single();

        if (error) throw error;

        return new Response(
          JSON.stringify({ balance: wallet?.balance?.toString() || "0.00", currency: "USD" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "add": {
        const { service, link, quantity, runs, interval } = body;

        if (!service || !link || !quantity) {
          return new Response(
            JSON.stringify({ error: "Missing required parameters: service, link, quantity" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // Get service details
        const { data: services } = await supabaseAdmin
          .from("services")
          .select("*")
          .eq("is_active", true);

        const serviceData = services?.[service - 1];
        if (!serviceData) {
          return new Response(
            JSON.stringify({ error: "Service not found" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // Check quantity limits
        if (quantity < serviceData.min_quantity || quantity > serviceData.max_quantity) {
          return new Response(
            JSON.stringify({ error: `Quantity must be between ${serviceData.min_quantity} and ${serviceData.max_quantity}` }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // Calculate price
        const price = (serviceData.price / 1000) * quantity;

        // Check balance
        const { data: wallet } = await supabaseAdmin
          .from("wallets")
          .select("balance")
          .eq("user_id", userId)
          .single();

        if (!wallet || wallet.balance < price) {
          return new Response(
            JSON.stringify({ error: "Insufficient balance" }),
            { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // Create order
        const orderData: any = {
          user_id: userId,
          service_id: serviceData.id,
          link,
          quantity,
          price,
          remains: quantity,
        };

        if (runs && interval && serviceData.drip_feed_enabled) {
          orderData.is_drip_feed = true;
          orderData.drip_runs = runs;
          orderData.drip_interval = interval;
          orderData.drip_interval_unit = "minutes";
        }

        const { data: order, error: orderError } = await supabaseAdmin
          .from("orders")
          .insert(orderData)
          .select()
          .single();

        if (orderError) throw orderError;

        // Deduct balance
        await supabaseAdmin
          .from("wallets")
          .update({
            balance: wallet.balance - price,
            total_spent: (wallet as any).total_spent + price,
          })
          .eq("user_id", userId);

        // Record transaction
        await supabaseAdmin.from("transactions").insert({
          user_id: userId,
          type: "order",
          amount: -price,
          balance_after: wallet.balance - price,
          order_id: order.id,
          description: `Order for ${serviceData.name}`,
          status: "completed",
        });

        // Process order with provider
        try {
          await supabaseAdmin.functions.invoke("process-order", {
            body: { order_id: order.id },
          });
        } catch (e) {
          console.error("Failed to process order:", e);
        }

        return new Response(
          JSON.stringify({ order: order.id }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "status": {
        const { order } = body;

        if (!order) {
          return new Response(
            JSON.stringify({ error: "Order ID is required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const { data: orderData, error } = await supabaseAdmin
          .from("orders")
          .select("*")
          .eq("id", order)
          .eq("user_id", userId)
          .single();

        if (error || !orderData) {
          return new Response(
            JSON.stringify({ error: "Order not found" }),
            { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        return new Response(
          JSON.stringify({
            status: orderData.status,
            start_count: orderData.start_count || 0,
            remains: orderData.remains || 0,
            currency: "USD",
            charge: orderData.price.toString(),
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "refill": {
        const { order } = body;

        if (!order) {
          return new Response(
            JSON.stringify({ error: "Order ID is required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const { data: orderData, error } = await supabaseAdmin
          .from("orders")
          .select("*, services(*, providers(*))")
          .eq("id", order)
          .eq("user_id", userId)
          .single();

        if (error || !orderData) {
          return new Response(
            JSON.stringify({ error: "Order not found" }),
            { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        if (!["completed", "partial"].includes(orderData.status || "")) {
          return new Response(
            JSON.stringify({ error: "Order is not eligible for refill" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // Call refill edge function
        try {
          const { data: refillData } = await supabaseAdmin.functions.invoke("refill-order", {
            body: { order_id: order },
          });
          return new Response(
            JSON.stringify({ refill: refillData?.refill_id || true }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        } catch (e) {
          return new Response(
            JSON.stringify({ error: "Failed to process refill" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      }

      case "cancel": {
        const { order } = body;

        if (!order) {
          return new Response(
            JSON.stringify({ error: "Order ID is required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // Call cancel edge function
        try {
          const { data: cancelData } = await supabaseAdmin.functions.invoke("cancel-order", {
            body: { order_id: order },
          });
          return new Response(
            JSON.stringify({ cancel: true, refunded: cancelData?.refunded }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        } catch (e) {
          return new Response(
            JSON.stringify({ error: "Failed to cancel order" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      }

      default:
        return new Response(
          JSON.stringify({ error: `Unknown action: ${action}` }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }
  } catch (error) {
    console.error("API Error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
