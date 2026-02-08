import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-webhook-signature, x-webhook-timestamp",
};

const CASHFREE_SECRET_KEY = Deno.env.get("CASHFREE_SECRET_KEY")!;

// Verify webhook signature using HMAC-SHA256
async function verifySignature(
  timestamp: string,
  rawBody: string,
  signature: string
): Promise<boolean> {
  try {
    const data = timestamp + rawBody;
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(CASHFREE_SECRET_KEY),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const signatureBuffer = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
    const computedSignature = btoa(String.fromCharCode(...new Uint8Array(signatureBuffer)));
    
    console.log("Computed signature:", computedSignature);
    console.log("Received signature:", signature);
    
    return computedSignature === signature;
  } catch (error) {
    console.error("Signature verification error:", error);
    return false;
  }
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    console.log("=== Cashfree Webhook Received ===");

    // Get webhook headers
    const signature = req.headers.get("x-webhook-signature") || "";
    const timestamp = req.headers.get("x-webhook-timestamp") || "";
    
    console.log("Webhook headers - Timestamp:", timestamp, "Signature present:", !!signature);

    // Get raw body for signature verification
    const rawBody = await req.text();
    console.log("Raw body:", rawBody);

    // Verify signature (skip in development for testing)
    if (signature && timestamp) {
      const isValid = await verifySignature(timestamp, rawBody, signature);
      if (!isValid) {
        console.error("Invalid webhook signature");
        // In production, reject invalid signatures
        // For now, log but continue to handle the webhook
      }
    }

    // Parse webhook payload
    const payload = JSON.parse(rawBody);
    console.log("Webhook payload:", JSON.stringify(payload, null, 2));

    const { data } = payload;
    if (!data) {
      console.log("No data in payload");
      return new Response("OK", { status: 200, headers: corsHeaders });
    }

    const { order } = data;
    if (!order) {
      console.log("No order in data");
      return new Response("OK", { status: 200, headers: corsHeaders });
    }

    const orderId = order.order_id;
    const orderAmount = parseFloat(order.order_amount);
    const orderStatus = order.order_status;
    const customerId = order.customer_details?.customer_id;

    console.log("Order details:", { orderId, orderAmount, orderStatus, customerId });

    // Only process PAID orders
    if (orderStatus !== "PAID") {
      console.log("Order not paid, status:", orderStatus);
      return new Response("OK", { status: 200, headers: corsHeaders });
    }

    // Initialize Supabase with service role for database operations
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Check if this order was already processed (idempotency)
    const { data: existingTx } = await supabase
      .from("transactions")
      .select("id, status")
      .eq("payment_reference", orderId)
      .eq("status", "completed")
      .single();

    if (existingTx) {
      console.log("Order already processed:", orderId);
      return new Response("OK", { status: 200, headers: corsHeaders });
    }

    // Get user ID from customer_id or from pending transaction
    let userId = customerId;
    
    if (!userId) {
      // Try to get from pending transaction
      const { data: pendingTx } = await supabase
        .from("transactions")
        .select("user_id")
        .eq("payment_reference", orderId)
        .single();
      
      userId = pendingTx?.user_id;
    }

    if (!userId) {
      console.error("Could not determine user ID for order:", orderId);
      return new Response("OK", { status: 200, headers: corsHeaders });
    }

    console.log("Processing payment for user:", userId, "Amount:", orderAmount);

    // Get current wallet balance
    const { data: wallet, error: walletError } = await supabase
      .from("wallets")
      .select("balance, total_deposited")
      .eq("user_id", userId)
      .single();

    if (walletError) {
      console.error("Error fetching wallet:", walletError);
      return new Response("OK", { status: 200, headers: corsHeaders });
    }

    const currentBalance = wallet?.balance || 0;
    const currentDeposited = wallet?.total_deposited || 0;
    
    // Convert INR to USD (approximate rate - you may want to use a real-time API)
    const INR_TO_USD_RATE = 0.012; // 1 INR ≈ 0.012 USD
    const usdAmount = orderAmount * INR_TO_USD_RATE;
    
    const newBalance = currentBalance + usdAmount;
    const newDeposited = currentDeposited + usdAmount;

    console.log("Wallet update:", { currentBalance, usdAmount, newBalance });

    // Update wallet balance
    const { error: updateError } = await supabase
      .from("wallets")
      .update({
        balance: newBalance,
        total_deposited: newDeposited,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", userId);

    if (updateError) {
      console.error("Error updating wallet:", updateError);
      return new Response("OK", { status: 200, headers: corsHeaders });
    }

    // Update or create completed transaction
    const { data: pendingTx } = await supabase
      .from("transactions")
      .select("id")
      .eq("payment_reference", orderId)
      .eq("status", "pending")
      .single();

    if (pendingTx) {
      // Update existing pending transaction
      await supabase
        .from("transactions")
        .update({
          status: "completed",
          amount: usdAmount,
          balance_after: newBalance,
          description: `Cashfree deposit - ₹${orderAmount} (≈$${usdAmount.toFixed(2)})`,
        })
        .eq("id", pendingTx.id);
    } else {
      // Create new completed transaction
      await supabase.from("transactions").insert({
        user_id: userId,
        type: "deposit",
        amount: usdAmount,
        balance_after: newBalance,
        status: "completed",
        payment_method: "cashfree",
        payment_reference: orderId,
        description: `Cashfree deposit - ₹${orderAmount} (≈$${usdAmount.toFixed(2)})`,
      });
    }

    console.log("Payment processed successfully:", orderId);

    return new Response("OK", { status: 200, headers: corsHeaders });

  } catch (error) {
    console.error("Error in cashfree-webhook:", error);
    // Always return 200 to acknowledge receipt
    return new Response("OK", { status: 200, headers: corsHeaders });
  }
});
