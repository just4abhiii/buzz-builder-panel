import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Cashfree Sandbox API (for TEST keys)
const CASHFREE_API_BASE = "https://sandbox.cashfree.com/pg";
const CASHFREE_APP_ID = Deno.env.get("CASHFREE_APP_ID")!;
const CASHFREE_SECRET_KEY = Deno.env.get("CASHFREE_SECRET_KEY")!;

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Get user from auth header
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ success: false, error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ success: false, error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Parse request body
    const { orderId } = await req.json();

    if (!orderId) {
      return new Response(
        JSON.stringify({ success: false, error: "Order ID is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Verifying order:", orderId, "for user:", user.id);

    // Initialize service role client for DB operations
    const serviceRoleClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Check if already completed (idempotency)
    const { data: existingTx } = await serviceRoleClient
      .from("transactions")
      .select("id, status")
      .eq("payment_reference", orderId)
      .eq("payment_method", "cashfree")
      .maybeSingle();

    if (existingTx?.status === "completed") {
      console.log("Order already completed:", orderId);
      return new Response(
        JSON.stringify({
          success: true,
          data: { orderId, status: "PAID", credited: true, alreadyProcessed: true },
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Fetch order status from Cashfree API
    const orderRes = await fetch(`${CASHFREE_API_BASE}/orders/${orderId}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "x-client-id": CASHFREE_APP_ID,
        "x-client-secret": CASHFREE_SECRET_KEY,
        "x-api-version": "2023-08-01",
      },
    });

    const orderData = await orderRes.json();
    console.log("Cashfree order status:", JSON.stringify(orderData));

    if (!orderRes.ok) {
      console.error("Failed to fetch order status:", orderData);
      return new Response(
        JSON.stringify({ success: false, error: "Failed to verify order" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const orderStatus = orderData.order_status;
    const orderAmount = parseFloat(orderData.order_amount || "0");

    // If payment is successful (PAID status), credit wallet
    if (orderStatus === "PAID") {
      console.log("Payment confirmed PAID, processing credit...");

      // Try to claim the pending transaction
      const processingDesc = `Cashfree deposit processing - ₹${orderAmount}`;
      
      const { data: claimedTx } = await serviceRoleClient
        .from("transactions")
        .update({ status: "processing", description: processingDesc })
        .eq("payment_reference", orderId)
        .eq("payment_method", "cashfree")
        .eq("status", "pending")
        .select("id")
        .maybeSingle();

      let txId = claimedTx?.id;

      if (!txId) {
        // Check if already processing or completed
        const { data: existingProcessing } = await serviceRoleClient
          .from("transactions")
          .select("id, status")
          .eq("payment_reference", orderId)
          .eq("payment_method", "cashfree")
          .in("status", ["processing", "completed"])
          .maybeSingle();

        if (existingProcessing) {
          console.log("Order already processing/completed:", orderId);
          return new Response(
            JSON.stringify({
              success: true,
              data: { 
                orderId, 
                status: orderStatus, 
                credited: existingProcessing.status === "completed",
                processing: existingProcessing.status === "processing"
              },
            }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // Create new processing transaction
        const { data: newTx, error: insertError } = await serviceRoleClient
          .from("transactions")
          .insert({
            user_id: user.id,
            type: "deposit",
            amount: 0,
            balance_after: 0,
            status: "processing",
            payment_method: "cashfree",
            payment_reference: orderId,
            description: processingDesc,
          })
          .select("id")
          .maybeSingle();

        if (insertError) {
          console.error("Failed to create transaction:", insertError);
          return new Response(
            JSON.stringify({ success: false, error: "Failed to process payment" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        txId = newTx?.id;
      }

      if (!txId) {
        console.error("No transaction ID available");
        return new Response(
          JSON.stringify({ success: false, error: "Transaction error" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Get current wallet balance
      const { data: wallet, error: walletError } = await serviceRoleClient
        .from("wallets")
        .select("balance, total_deposited")
        .eq("user_id", user.id)
        .single();

      if (walletError) {
        console.error("Error fetching wallet:", walletError);
        await serviceRoleClient.from("transactions").update({ status: "failed" }).eq("id", txId);
        return new Response(
          JSON.stringify({ success: false, error: "Wallet error" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const currentBalance = Number(wallet?.balance || 0);
      const currentDeposited = Number(wallet?.total_deposited || 0);

      // Convert INR to USD (fixed rate)
      const INR_TO_USD_RATE = 0.012;
      const usdAmount = orderAmount * INR_TO_USD_RATE;

      const newBalance = currentBalance + usdAmount;
      const newDeposited = currentDeposited + usdAmount;

      console.log("Crediting wallet:", { currentBalance, usdAmount, newBalance });

      // Update wallet balance
      const { error: updateError } = await serviceRoleClient
        .from("wallets")
        .update({
          balance: newBalance,
          total_deposited: newDeposited,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", user.id);

      if (updateError) {
        console.error("Error updating wallet:", updateError);
        await serviceRoleClient.from("transactions").update({ status: "failed" }).eq("id", txId);
        return new Response(
          JSON.stringify({ success: false, error: "Failed to credit wallet" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Finalize transaction
      const finalDesc = `Cashfree deposit - ₹${orderAmount} (≈$${usdAmount.toFixed(4)})`;

      await serviceRoleClient
        .from("transactions")
        .update({
          status: "completed",
          amount: usdAmount,
          balance_after: newBalance,
          description: finalDesc,
        })
        .eq("id", txId);

      console.log("✅ Wallet credited successfully:", usdAmount);

      return new Response(
        JSON.stringify({
          success: true,
          data: { 
            orderId, 
            status: orderStatus, 
            credited: true, 
            amount: usdAmount,
            inrAmount: orderAmount
          },
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Handle other statuses
    if (orderStatus === "EXPIRED") {
      // Mark as failed if pending
      await serviceRoleClient
        .from("transactions")
        .update({ status: "failed", description: "Payment expired" })
        .eq("payment_reference", orderId)
        .eq("payment_method", "cashfree")
        .eq("status", "pending");
    }

    return new Response(
      JSON.stringify({
        success: true,
        data: { orderId, status: orderStatus, credited: false },
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in cashfree-verify-order:", error);
    return new Response(
      JSON.stringify({ success: false, error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
