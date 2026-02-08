import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Cashfree API Configuration
const CASHFREE_APP_ID = Deno.env.get("CASHFREE_APP_ID")!;
const CASHFREE_SECRET_KEY = Deno.env.get("CASHFREE_SECRET_KEY")!;

// Use sandbox for TEST credentials, production for live
const isTestMode = CASHFREE_APP_ID?.startsWith("TEST");
const CASHFREE_API_BASE = isTestMode ? "https://sandbox.cashfree.com/pg" : "https://api.cashfree.com/pg";

const INR_TO_USD_RATE = 0.012; // 1 INR ≈ 0.012 USD (fallback)

type VerifyResponseData = {
  orderId: string;
  status: string;
  credited: boolean;
  usdAmount?: number;
};

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    console.log("=== Cashfree Verify Order ===");

    // Validate auth
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ success: false, error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Auth client (to read claims)
    const supabaseAuth = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabaseAuth.auth.getClaims(token);
    if (claimsError || !claimsData?.claims?.sub) {
      console.error("Auth claims error:", claimsError);
      return new Response(JSON.stringify({ success: false, error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userId = claimsData.claims.sub;

    const { orderId } = await req.json();
    if (!orderId || typeof orderId !== "string") {
      return new Response(JSON.stringify({ success: false, error: "Missing orderId" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Admin client (to update wallet/transactions)
    const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Idempotency: already credited?
    const { data: existingCompleted } = await supabaseAdmin
      .from("transactions")
      .select("id")
      .eq("payment_reference", orderId)
      .eq("payment_method", "cashfree")
      .eq("status", "completed")
      .maybeSingle();

    if (existingCompleted) {
      const data: VerifyResponseData = { orderId, status: "COMPLETED", credited: true };
      return new Response(JSON.stringify({ success: true, data }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch order from Cashfree
    const orderRes = await fetch(`${CASHFREE_API_BASE}/orders/${encodeURIComponent(orderId)}`, {
      method: "GET",
      headers: {
        "x-client-id": CASHFREE_APP_ID,
        "x-client-secret": CASHFREE_SECRET_KEY,
        "x-api-version": "2023-08-01",
      },
    });

    const orderJson = await orderRes.json();
    console.log("Cashfree get-order status:", {
      ok: orderRes.ok,
      order_status: orderJson?.order_status,
      order_amount: orderJson?.order_amount,
      order_currency: orderJson?.order_currency,
      cf_order_id: orderJson?.cf_order_id,
    });

    if (!orderRes.ok) {
      return new Response(
        JSON.stringify({
          success: false,
          error: orderJson?.message || "Failed to fetch order status",
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const customerId = orderJson?.customer_details?.customer_id;
    if (!customerId || customerId !== userId) {
      console.error("Order does not belong to user", { orderId, userId, customerId });
      return new Response(JSON.stringify({ success: false, error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const cfOrderId = String(orderJson?.cf_order_id || "");
    const orderStatus = String(orderJson?.order_status || "UNKNOWN");
    const orderAmountInr = Number(orderJson?.order_amount || 0);
    const orderCurrency = String(orderJson?.order_currency || "INR");

    // If not paid yet, just return status (and mark failed if terminal)
    if (orderStatus !== "PAID") {
      if (["EXPIRED", "TERMINATED"].includes(orderStatus)) {
        await supabaseAdmin
          .from("transactions")
          .update({
            status: "failed",
            description: `Cashfree deposit failed - ₹${orderAmountInr} (${orderStatus})${cfOrderId ? ` • CF:${cfOrderId}` : ""}`,
          })
          .eq("payment_reference", orderId)
          .eq("payment_method", "cashfree")
          .eq("status", "pending");
      }

      const data: VerifyResponseData = { orderId, status: orderStatus, credited: false };
      return new Response(JSON.stringify({ success: true, data }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Order is PAID. Double-check using payments list (more reliable than order_status alone).
    const paymentsRes = await fetch(`${CASHFREE_API_BASE}/orders/${encodeURIComponent(orderId)}/payments`, {
      method: "GET",
      headers: {
        "x-client-id": CASHFREE_APP_ID,
        "x-client-secret": CASHFREE_SECRET_KEY,
        "x-api-version": "2023-08-01",
      },
    });

    const paymentsJson = await paymentsRes.json();

    if (!paymentsRes.ok || !Array.isArray(paymentsJson)) {
      console.error("Cashfree payments lookup failed", {
        ok: paymentsRes.ok,
        message: paymentsJson?.message,
      });
      // If payments endpoint fails, do NOT credit to avoid accidental loss.
      const data: VerifyResponseData = { orderId, status: "PAID", credited: false };
      return new Response(JSON.stringify({ success: true, data }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const successPayment = paymentsJson.find((p: any) => p?.payment_status === "SUCCESS");
    if (!successPayment) {
      console.log("Order is PAID but no SUCCESS payment found yet; skipping credit", { orderId });
      const data: VerifyResponseData = { orderId, status: "PAID", credited: false };
      return new Response(JSON.stringify({ success: true, data }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const cfPaymentId = String(successPayment?.cf_payment_id || "");
    const paymentStatus = String(successPayment?.payment_status || "");
    const paymentAmountInr = Number(successPayment?.payment_amount ?? orderAmountInr);
    const paymentCurrency = String(successPayment?.payment_currency || orderCurrency);

    // Sanity checks
    if (paymentStatus !== "SUCCESS" || paymentCurrency !== "INR" || paymentAmountInr <= 0) {
      console.error("Unexpected payment data; skipping credit", {
        orderId,
        paymentStatus,
        paymentAmountInr,
        paymentCurrency,
      });
      const data: VerifyResponseData = { orderId, status: "PAID", credited: false };
      return new Response(JSON.stringify({ success: true, data }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Idempotency check again (webhook may have credited while we were fetching)
    const { data: alreadyCompletedNow } = await supabaseAdmin
      .from("transactions")
      .select("id")
      .eq("payment_reference", orderId)
      .eq("payment_method", "cashfree")
      .eq("status", "completed")
      .maybeSingle();

    if (alreadyCompletedNow) {
      const data: VerifyResponseData = { orderId, status: "COMPLETED", credited: true };
      return new Response(JSON.stringify({ success: true, data }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Claim a pending transaction row (prevents double-credit across webhook + polling)
    const claimDesc = `Cashfree deposit processing - ₹${paymentAmountInr}${cfOrderId ? ` • CF:${cfOrderId}` : ""}${cfPaymentId ? ` • PAY:${cfPaymentId}` : ""}`;

    const { data: claimedTx, error: claimError } = await supabaseAdmin
      .from("transactions")
      .update({ status: "processing", description: claimDesc })
      .eq("payment_reference", orderId)
      .eq("payment_method", "cashfree")
      .eq("status", "pending")
      .select("id")
      .maybeSingle();

    if (claimError) {
      console.error("Failed to claim pending transaction", claimError);
      return new Response(JSON.stringify({ success: false, error: "Failed to claim transaction" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // If we couldn't claim, someone else is already processing/has processed.
    let txId = claimedTx?.id as string | undefined;

    if (!txId) {
      const { data: processingTx } = await supabaseAdmin
        .from("transactions")
        .select("id")
        .eq("payment_reference", orderId)
        .eq("payment_method", "cashfree")
        .eq("status", "processing")
        .maybeSingle();

      if (processingTx) {
        const data: VerifyResponseData = { orderId, status: "PROCESSING", credited: false };
        return new Response(JSON.stringify({ success: true, data }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Last resort: create a processing tx row (should be rare; create-order usually creates pending)
      const { data: insertedTx, error: insertTxError } = await supabaseAdmin
        .from("transactions")
        .insert({
          user_id: userId,
          type: "deposit",
          amount: 0,
          balance_after: 0,
          status: "processing",
          payment_method: "cashfree",
          payment_reference: orderId,
          description: claimDesc,
        })
        .select("id")
        .maybeSingle();

      if (insertTxError) {
        console.error("Failed to create processing transaction", insertTxError);
        return new Response(JSON.stringify({ success: false, error: "Failed to create transaction" }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      txId = insertedTx?.id;
    }

    if (!txId) {
      return new Response(JSON.stringify({ success: false, error: "Transaction not found" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Credit wallet
    const usdAmount = paymentAmountInr * INR_TO_USD_RATE;

    const { data: wallet, error: walletError } = await supabaseAdmin
      .from("wallets")
      .select("balance, total_deposited")
      .eq("user_id", userId)
      .maybeSingle();

    if (walletError) {
      console.error("Error fetching wallet:", walletError);
      await supabaseAdmin.from("transactions").update({ status: "failed" }).eq("id", txId);
      return new Response(JSON.stringify({ success: false, error: "Failed to fetch wallet" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const currentBalance = Number(wallet?.balance || 0);
    const currentDeposited = Number(wallet?.total_deposited || 0);

    const newBalance = currentBalance + usdAmount;
    const newDeposited = currentDeposited + usdAmount;

    const { error: updateWalletError } = await supabaseAdmin
      .from("wallets")
      .update({
        balance: newBalance,
        total_deposited: newDeposited,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", userId);

    if (updateWalletError) {
      console.error("Error updating wallet:", updateWalletError);
      await supabaseAdmin.from("transactions").update({ status: "failed" }).eq("id", txId);
      return new Response(JSON.stringify({ success: false, error: "Failed to update wallet" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Finalize transaction
    const finalDesc = `Cashfree deposit - ₹${paymentAmountInr} (≈$${usdAmount.toFixed(4)})${cfOrderId ? ` • CF:${cfOrderId}` : ""}${cfPaymentId ? ` • PAY:${cfPaymentId}` : ""}`;

    await supabaseAdmin
      .from("transactions")
      .update({
        status: "completed",
        amount: usdAmount,
        balance_after: newBalance,
        description: finalDesc,
      })
      .eq("id", txId);

    const data: VerifyResponseData = {
      orderId,
      status: "PAID",
      credited: true,
      usdAmount,
    };

    return new Response(JSON.stringify({ success: true, data }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in cashfree-verify-order:", error);
    return new Response(JSON.stringify({ success: false, error: "Internal server error" }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
