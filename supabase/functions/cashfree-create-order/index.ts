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
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  console.log("Cashfree credentials check:", {
    appIdLength: CASHFREE_APP_ID.length,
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

    // Parse request body
    const { amount, phone } = await req.json();

    if (!amount || amount < 10) {
      return new Response(
        JSON.stringify({ success: false, error: "Minimum amount is ₹10" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Generate unique order ID
    const orderId = `CF_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    console.log("Creating Cashfree order:", { orderId, amount, userId: user.id });

    // Create order in Cashfree (no hosted payment URL)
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
      order_expiry_time: new Date(Date.now() + 15 * 60 * 1000).toISOString(), // 15 minutes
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

    const paymentSessionId = orderData.payment_session_id;

    // Generate UPI QR code using Cashfree Pay API (qrcode channel)
    let upiQrString: string | null = null;
    let upiLink: string | null = null;
    let cfPaymentId: string | null = null;

    try {
      // Request UPI QR Code payment session
      const upiPayload = {
        payment_session_id: paymentSessionId,
        payment_method: {
          upi: {
            channel: "qrcode",
          },
        },
      };

      console.log("Creating UPI QR session:", JSON.stringify(upiPayload));

      const upiRes = await fetch(`${CASHFREE_API_BASE}/orders/sessions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-client-id": CASHFREE_APP_ID,
          "x-client-secret": CASHFREE_SECRET_KEY,
          "x-api-version": "2023-08-01",
        },
        body: JSON.stringify(upiPayload),
      });

      const upiData = await upiRes.json();
      console.log("UPI QR session response:", JSON.stringify(upiData));

      // Extract QR code string from response
      // Cashfree returns: { data: { payload: { qrcode: "upi://pay?..." } } }
      if (upiData?.data?.payload?.qrcode) {
        upiQrString = upiData.data.payload.qrcode;
        cfPaymentId = upiData.data.cf_payment_id || null;
        console.log("UPI QR string obtained successfully");
      } else if (upiData?.code === "s2s_enabled_not_approved") {
        // S2S not approved - generate manual UPI link as fallback
        console.log("S2S not approved, generating manual UPI link");
        // We'll generate a static UPI link (requires VPA from Cashfree dashboard)
        // For now, we'll indicate this isn't available
      } else {
        console.log("QR code not available in response:", upiData);
      }

    } catch (upiError) {
      console.error("UPI QR session error:", upiError);
    }

    // If QR code generation failed, try UPI collect (link) as fallback
    if (!upiQrString) {
      try {
        const collectPayload = {
          payment_session_id: paymentSessionId,
          payment_method: {
            upi: {
              channel: "link",
            },
          },
        };

        console.log("Trying UPI link channel:", JSON.stringify(collectPayload));

        const collectRes = await fetch(`${CASHFREE_API_BASE}/orders/sessions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-client-id": CASHFREE_APP_ID,
            "x-client-secret": CASHFREE_SECRET_KEY,
            "x-api-version": "2023-08-01",
          },
          body: JSON.stringify(collectPayload),
        });

        const collectData = await collectRes.json();
        console.log("UPI link response:", JSON.stringify(collectData));

        if (collectData?.data?.payload?.link) {
          upiLink = collectData.data.payload.link;
          cfPaymentId = collectData.data.cf_payment_id || cfPaymentId;
        }
      } catch (linkError) {
        console.error("UPI link error:", linkError);
      }
    }

    // Generate UPI intent deep links for popular apps
    // These work with the UPI string directly
    const upiIntentLinks = upiQrString ? {
      gpay: `gpay://upi/${upiQrString.replace("upi://pay?", "")}`,
      phonepe: `phonepe://pay?${upiQrString.replace("upi://pay?", "")}`,
      paytm: `paytmmp://pay?${upiQrString.replace("upi://pay?", "")}`,
      bhim: upiQrString, // BHIM uses standard UPI link
      generic: upiQrString, // Generic UPI link works with any app
    } : null;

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

    console.log("Order created successfully:", orderId, "QR available:", !!upiQrString);

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          orderId,
          paymentSessionId,
          orderAmount: amount,
          cfPaymentId,
          // UPI payment data (NO hosted forms!)
          upiQrString, // Raw UPI string for QR code generation
          upiLink, // Fallback link if QR not available
          upiIntentLinks, // Deep links for UPI apps
          expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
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
