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

    // Verify signature (Cashfree should always send signature + timestamp)
    if (!signature || !timestamp) {
      console.error("Missing webhook signature headers");
      return new Response("Missing signature", { status: 400, headers: corsHeaders });
    }

    const isValid = await verifySignature(timestamp, rawBody, signature);
    if (!isValid) {
      console.error("Invalid webhook signature");
      return new Response("Invalid signature", { status: 401, headers: corsHeaders });
    }

    // Parse webhook payload
    const payload = JSON.parse(rawBody);
    console.log("Webhook payload:", JSON.stringify(payload, null, 2));

    // Check webhook type - Cashfree sends PAYMENT_SUCCESS_WEBHOOK for successful payments
    const webhookType = payload.type;
    console.log("Webhook type:", webhookType);

    // Only process success webhooks
    if (webhookType !== "PAYMENT_SUCCESS_WEBHOOK") {
      console.log("Not a success webhook, type:", webhookType);
      return new Response("OK", { status: 200, headers: corsHeaders });
    }

    const { data } = payload;
    if (!data) {
      console.log("No data in payload");
      return new Response("OK", { status: 200, headers: corsHeaders });
    }

    // Extract order and payment info from Cashfree webhook structure
    const order = data.order;
    const payment = data.payment;
    const customerDetails = data.customer_details;

    if (!order || !payment) {
      console.log("No order or payment in data");
      return new Response("OK", { status: 200, headers: corsHeaders });
    }

    const orderId = order.order_id;
    const orderAmount = parseFloat(order.order_amount);
    const paymentStatus = payment.payment_status;
    const customerId = customerDetails?.customer_id;

    console.log("Order details:", { orderId, orderAmount, paymentStatus, customerId });

    // Only process SUCCESS payments
    if (paymentStatus !== "SUCCESS") {
      console.log("Payment not successful, status:", paymentStatus);
      return new Response("OK", { status: 200, headers: corsHeaders });
    }

    // Initialize Supabase with service role for database operations
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Idempotency: already completed?
    const { data: existingCompleted } = await supabase
      .from("transactions")
      .select("id")
      .eq("payment_reference", orderId)
      .eq("payment_method", "cashfree")
      .eq("status", "completed")
      .maybeSingle();

    if (existingCompleted) {
      console.log("Order already completed:", orderId);
      return new Response("OK", { status: 200, headers: corsHeaders });
    }

    // Determine user id
    let userId = customerId;

    if (!userId) {
      const { data: pendingTxUser } = await supabase
        .from("transactions")
        .select("user_id")
        .eq("payment_reference", orderId)
        .eq("payment_method", "cashfree")
        .maybeSingle();

      userId = pendingTxUser?.user_id;
    }

    if (!userId) {
      console.error("Could not determine user ID for order:", orderId);
      return new Response("OK", { status: 200, headers: corsHeaders });
    }

    // Claim a pending transaction to prevent double-credit (webhook + verify-order polling)
    const paymentId = String((payment as any)?.cf_payment_id || (payment as any)?.payment_id || "");
    const processingDesc = `Cashfree deposit processing - ₹${orderAmount}${paymentId ? ` • PAY:${paymentId}` : ""}`;

    const { data: claimedTx, error: claimError } = await supabase
      .from("transactions")
      .update({ status: "processing", description: processingDesc })
      .eq("payment_reference", orderId)
      .eq("payment_method", "cashfree")
      .eq("status", "pending")
      .select("id")
      .maybeSingle();

    if (claimError) {
      console.error("Failed to claim pending transaction:", claimError);
      return new Response("OK", { status: 200, headers: corsHeaders });
    }

    let txId = claimedTx?.id as string | undefined;

    if (!txId) {
      // If it's already being processed, don't credit again.
      const { data: processingTx } = await supabase
        .from("transactions")
        .select("id")
        .eq("payment_reference", orderId)
        .eq("payment_method", "cashfree")
        .eq("status", "processing")
        .maybeSingle();

      if (processingTx) {
        console.log("Order is already being processed:", orderId);
        return new Response("OK", { status: 200, headers: corsHeaders });
      }

      // Last resort: create a processing tx row (rare)
      const { data: insertedTx, error: insertError } = await supabase
        .from("transactions")
        .insert({
          user_id: userId,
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
        console.error("Failed to insert processing transaction:", insertError);
        return new Response("OK", { status: 200, headers: corsHeaders });
      }

      txId = insertedTx?.id;
    }

    if (!txId) {
      console.error("No transaction row available to finalize", { orderId });
      return new Response("OK", { status: 200, headers: corsHeaders });
    }

    console.log("Processing payment for user:", userId, "Amount:", orderAmount, "order:", orderId);

    // Get current wallet balance
    const { data: wallet, error: walletError } = await supabase
      .from("wallets")
      .select("balance, total_deposited")
      .eq("user_id", userId)
      .single();

    if (walletError) {
      console.error("Error fetching wallet:", walletError);
      await supabase.from("transactions").update({ status: "failed" }).eq("id", txId);
      return new Response("OK", { status: 200, headers: corsHeaders });
    }

    const currentBalance = Number(wallet?.balance || 0);
    const currentDeposited = Number(wallet?.total_deposited || 0);

    // Convert INR to USD (fixed rate)
    const INR_TO_USD_RATE = 0.012;
    const usdAmount = orderAmount * INR_TO_USD_RATE;

    const newBalance = currentBalance + usdAmount;
    const newDeposited = currentDeposited + usdAmount;

    console.log("Wallet update:", { currentBalance, usdAmount, newBalance, orderId });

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
      await supabase.from("transactions").update({ status: "failed" }).eq("id", txId);
      return new Response("OK", { status: 200, headers: corsHeaders });
    }

    // Finalize transaction
    const finalDesc = `Cashfree deposit - ₹${orderAmount} (≈$${usdAmount.toFixed(4)})${paymentId ? ` • PAY:${paymentId}` : ""}`;

    const { error: txUpdateError } = await supabase
      .from("transactions")
      .update({
        status: "completed",
        amount: usdAmount,
        balance_after: newBalance,
        description: finalDesc,
      })
      .eq("id", txId);

    if (txUpdateError) {
      console.error("Error finalizing transaction:", txUpdateError);
    } else {
      console.log("Transaction completed:", txId);
    }

    console.log("Payment processed successfully:", orderId);

    return new Response("OK", { status: 200, headers: corsHeaders });

  } catch (error) {
    console.error("Error in cashfree-webhook:", error);
    // Always return 200 to acknowledge receipt
    return new Response("OK", { status: 200, headers: corsHeaders });
  }
});
