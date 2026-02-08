import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Cashfree API Configuration
const CASHFREE_APP_ID = Deno.env.get("CASHFREE_APP_ID")!;
const CASHFREE_SECRET_KEY = Deno.env.get("CASHFREE_SECRET_KEY")!;

// Use sandbox for TEST credentials, production for live
const isTestMode = CASHFREE_APP_ID?.startsWith("TEST");
const CASHFREE_API_BASE = isTestMode ? "https://sandbox.cashfree.com/pg" : "https://api.cashfree.com/pg";
const CASHFREE_ORDERS_URL = `${CASHFREE_API_BASE}/orders`;
const CASHFREE_SESSIONS_URL = `${CASHFREE_API_BASE}/orders/sessions`;

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    console.log("=== Cashfree Create Order ===");

    // Validate auth
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      console.error("Missing or invalid authorization header");
      return new Response(
        JSON.stringify({ success: false, error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Initialize Supabase client
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    // Verify user
    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      console.error("Auth claims error:", claimsError);
      return new Response(
        JSON.stringify({ success: false, error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = claimsData.claims.sub;
    console.log("User ID:", userId);

    // Parse request body
    const { amount, phone } = await req.json();
    console.log("Request - Amount:", amount, "Phone:", phone);

    // Validate amount (minimum ₹1)
    if (!amount || amount < 1) {
      return new Response(
        JSON.stringify({ success: false, error: "Minimum amount is ₹1" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate phone
    if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
      return new Response(
        JSON.stringify({ success: false, error: "Please enter a valid 10-digit phone number" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get user profile for email
    const { data: profile } = await supabase
      .from("profiles")
      .select("email, full_name")
      .eq("user_id", userId)
      .single();

    const customerEmail = profile?.email || `user-${userId.slice(0, 8)}@temp.com`;
    const customerName = profile?.full_name || "User";

    // Generate unique order ID
    const orderId = `CF_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    
    // Get return URL (will be set by frontend)
    const returnUrl = `${Deno.env.get("SUPABASE_URL")?.replace(".supabase.co", ".lovable.app") || "https://digitalxfame.lovable.app"}/wallet?status=success&order_id=${orderId}`;
    const notifyUrl = `${Deno.env.get("SUPABASE_URL")}/functions/v1/cashfree-webhook`;

    console.log("Creating Cashfree order:", { orderId, amount, returnUrl, notifyUrl });

    // Create order with Cashfree
    const cashfreeResponse = await fetch(CASHFREE_ORDERS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-client-id": CASHFREE_APP_ID,
        "x-client-secret": CASHFREE_SECRET_KEY,
        "x-api-version": "2023-08-01",
      },
      body: JSON.stringify({
        order_id: orderId,
        order_amount: amount,
        order_currency: "INR",
        customer_details: {
          customer_id: userId,
          customer_phone: phone,
          customer_email: customerEmail,
          customer_name: customerName,
        },
        order_meta: {
          return_url: returnUrl,
          notify_url: notifyUrl,
        },
      }),
    });

    const cashfreeData = await readJsonSafely(cashfreeResponse);
    console.log("Cashfree response:", JSON.stringify(cashfreeData));

    if (!cashfreeResponse.ok || !cashfreeData.payment_session_id) {
      console.error("Cashfree API error:", cashfreeData);
      return new Response(
        JSON.stringify({
          success: false,
          error: cashfreeData.message || "Failed to create payment order",
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Create UPI QR session (order pay) so QR is 100% linked to THIS Cashfree order
    let qrCode: string | null = null;
    let qrCodeUrl: string | null = null;

    try {
      const sessionsRes = await fetch(CASHFREE_SESSIONS_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-client-id": CASHFREE_APP_ID,
          "x-client-secret": CASHFREE_SECRET_KEY,
          "x-api-version": "2025-01-01",
        },
        body: JSON.stringify({
          payment_session_id: cashfreeData.payment_session_id,
          payment_method: {
            upi: {
              channel: "qrcode",
            },
          },
        }),
      });

      const sessionsJson = await readJsonSafely(sessionsRes);
      console.log("Cashfree sessions(qrcode) response:", JSON.stringify(sessionsJson));

      // Try best-effort extraction (Cashfree may change exact key names)
      const payload = sessionsJson?.data?.payload ?? sessionsJson?.data ?? {};
      qrCode =
        payload?.qrCode ??
        payload?.qr_code ??
        payload?.qr_code_base64 ??
        payload?.qrcode ??
        sessionsJson?.qrCode ??
        sessionsJson?.qr_code ??
        null;

      qrCodeUrl =
        payload?.qrCodeUrl ??
        payload?.qr_code_url ??
        payload?.qrCodeUrlString ??
        payload?.qrCodeUri ??
        payload?.qr_code_uri ??
        sessionsJson?.data?.url ??
        null;

      // Normalize base64 to data URL if needed
      if (qrCode && !String(qrCode).startsWith("data:image")) {
        qrCode = `data:image/png;base64,${qrCode}`;
      }
    } catch (e) {
      console.error("Failed to create Cashfree QR session:", e);
      // We'll still return payment_session_id; frontend can fallback if needed
    }

    // Get current wallet balance
    const { data: wallet } = await supabase
      .from("wallets")
      .select("balance")
      .eq("user_id", userId)
      .single();

    // Create pending transaction record
    // Note: In the app, transaction.amount is treated as USD, but this payment is in INR.
    // So we keep amount as 0 while pending, and set the final USD amount only after webhook/verification.
    const { error: txError } = await supabase.from("transactions").insert({
      user_id: userId,
      type: "deposit",
      amount: 0,
      balance_after: wallet?.balance || 0,
      status: "pending",
      payment_method: "cashfree",
      payment_reference: orderId,
      description: `Cashfree deposit initiated - ₹${amount}`,
    });

    if (txError) {
      console.error("Error creating pending transaction:", txError);
      // Continue anyway - webhook will handle it
    }

    console.log("Order created successfully:", orderId);

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          orderId: orderId,
          paymentSessionId: cashfreeData.payment_session_id,
          orderAmount: amount,
          environment: isTestMode ? "sandbox" : "production",
          qrCode,
          qrCodeUrl,
        },
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );

  } catch (error) {
    console.error("Error in cashfree-create-order:", error);
    return new Response(
      JSON.stringify({ success: false, error: "Internal server error" }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

async function readJsonSafely(res: Response): Promise<any> {
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    const text = await res.text();
    console.error("Expected JSON but got:", contentType);
    console.error("Response preview:", text.substring(0, 400));
    throw new Error(`Cashfree API returned non-JSON. Status: ${res.status}`);
  }
  return await res.json();
}

