import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Cashfree LIVE API (Production)
const CASHFREE_API_BASE = "https://api.cashfree.com/pg";

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  // Get and validate Cashfree credentials
  const CASHFREE_APP_ID = Deno.env.get("CASHFREE_APP_ID");
  const CASHFREE_SECRET_KEY = Deno.env.get("CASHFREE_SECRET_KEY");

  if (!CASHFREE_APP_ID || !CASHFREE_SECRET_KEY) {
    console.error("Missing Cashfree credentials:", {
      hasAppId: !!CASHFREE_APP_ID,
      hasSecretKey: !!CASHFREE_SECRET_KEY,
    });
    return new Response(
      JSON.stringify({
        success: false,
        error: "Payment gateway not configured. Please contact support.",
        debug: "Missing CASHFREE_APP_ID or CASHFREE_SECRET_KEY",
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  // Log credential info (without revealing actual values)
  console.log("Cashfree credentials check:", {
    appIdLength: CASHFREE_APP_ID.length,
    secretKeyLength: CASHFREE_SECRET_KEY.length,
    appIdPrefix: CASHFREE_APP_ID.substring(0, 4) + "...",
  });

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

    // Parse request body - wantQr is optional, defaults to false for fastest response
    const { amount, phone, wantQr = false } = await req.json();

    if (!amount || amount < 10) {
      return new Response(
        JSON.stringify({ success: false, error: "Minimum amount is ₹10" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Generate unique order ID
    const orderId = `CF_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    console.log("Creating Cashfree order:", { orderId, amount, userId: user.id });

    // Create order in Cashfree
    const orderPayload = {
      order_id: orderId,
      order_amount: amount,
      order_currency: "INR",
      customer_details: {
        customer_id: user.id,
        customer_email: user.email || "user@example.com",
        customer_phone: phone || "9999999999",
      },
      order_meta: {
        notify_url: `${Deno.env.get("SUPABASE_URL")}/functions/v1/cashfree-webhook`,
      },
      order_expiry_time: new Date(Date.now() + 20 * 60 * 1000).toISOString(), // 20 minutes (Cashfree production requires min 15 min)
    };

    console.log("Cashfree order payload:", JSON.stringify(orderPayload));

    const orderRes = await fetch(`${CASHFREE_API_BASE}/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-client-id": CASHFREE_APP_ID,
        "x-client-secret": CASHFREE_SECRET_KEY,
        "x-api-version": "2023-08-01",
      },
      body: JSON.stringify(orderPayload),
    });

    const orderData = await orderRes.json();
    console.log("Cashfree order response:", JSON.stringify(orderData));

    if (!orderRes.ok || !orderData.payment_session_id) {
      console.error("Failed to create Cashfree order:", orderData);
      return new Response(
        JSON.stringify({ success: false, error: orderData.message || "Failed to create order" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Only attempt QR session if explicitly requested (saves ~500ms when not needed)
    let qrCode: string | null = null;
    let cfPaymentId: string | null = null;
    let qrUnavailableReason: string | null = null;

    if (wantQr) {
      try {
        const qrPayload = {
          payment_session_id: orderData.payment_session_id,
          payment_method: {
            upi: {
              channel: "qrcode",
            },
          },
        };

        console.log("Creating UPI QR session:", JSON.stringify(qrPayload));

        // Use AbortController for timeout (3 sec max)
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000);

        const qrRes = await fetch(`${CASHFREE_API_BASE}/orders/sessions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-client-id": CASHFREE_APP_ID,
            "x-client-secret": CASHFREE_SECRET_KEY,
            "x-api-version": "2023-08-01",
          },
          body: JSON.stringify(qrPayload),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        const qrData = await qrRes.json();
        console.log("QR session response:", JSON.stringify(qrData));

        // Extract QR code from response
        qrCode = qrData?.data?.payload?.qrcode || null;
        cfPaymentId = qrData?.data?.cf_payment_id || qrData?.cf_payment_id || null;

        // Check for S2S not enabled error
        if (!qrCode && qrData?.code === "s2s_enabled_not_approved") {
          qrUnavailableReason = "In-app QR requires S2S approval from Cashfree";
        }
      } catch (qrError) {
        console.error("QR session error (non-blocking):", qrError);
        qrUnavailableReason = "QR generation timed out or failed";
      }
    } else {
      console.log("Skipping QR session (wantQr=false) for faster response");
    }

    // Generate payment link for hosted checkout (fallback when S2S QR not available)
    const paymentLink = `https://payments.cashfree.com/forms/pay?orderId=${orderId}&paymentSessionId=${orderData.payment_session_id}`;

    // Create pending transaction record
    const serviceRoleClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Get current wallet balance
    const { data: wallet } = await serviceRoleClient
      .from("wallets")
      .select("balance")
      .eq("user_id", user.id)
      .single();

    const currentBalance = wallet?.balance || 0;

    // Insert pending transaction
    await serviceRoleClient.from("transactions").insert({
      user_id: user.id,
      type: "deposit",
      amount: 0, // Will be updated on success
      balance_after: currentBalance,
      status: "pending",
      payment_method: "cashfree",
      payment_reference: orderId,
      description: `Cashfree deposit initiated - ₹${amount}`,
    });

    console.log("Order created successfully:", orderId);

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          orderId,
          paymentSessionId: orderData.payment_session_id,
          orderAmount: amount,
          cfPaymentId,
          qrCode,
          qrUnavailableReason,
          paymentLink,
          expiresAt: new Date(Date.now() + 20 * 60 * 1000).toISOString(),
        },
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in cashfree-create-order:", error);
    return new Response(
      JSON.stringify({ success: false, error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
