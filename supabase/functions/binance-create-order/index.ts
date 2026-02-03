import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createHmac } from "node:crypto";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const binanceApiKey = Deno.env.get("BINANCE_API_KEY");
    const binanceSecretKey = Deno.env.get("BINANCE_SECRET_KEY");

    if (!binanceApiKey || !binanceSecretKey) {
      console.error("Binance API credentials not configured");
      return new Response(
        JSON.stringify({ success: false, error: "Binance API not configured" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate auth
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(
        JSON.stringify({ success: false, error: "Unauthorized" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
    
    if (claimsError || !claimsData?.claims) {
      return new Response(
        JSON.stringify({ success: false, error: "Unauthorized" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = claimsData.claims.sub as string;
    const { amount, currency = "USDT" } = await req.json();

    if (!amount || amount < 5) {
      return new Response(
        JSON.stringify({ success: false, error: "Minimum deposit is $5" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create Binance Pay order
    const timestamp = Date.now();
    const nonce = generateNonce();
    const merchantTradeNo = `DF${userId.substring(0, 8)}${timestamp}`;

    const orderData = {
      env: {
        terminalType: "WEB",
      },
      merchantTradeNo,
      orderAmount: amount.toFixed(2),
      currency,
      goods: {
        goodsType: "02",
        goodsCategory: "Z000",
        referenceGoodsId: "wallet_deposit",
        goodsName: "Wallet Deposit",
        goodsDetail: `Add ${amount} ${currency} to Digital Fame wallet`,
      },
      returnUrl: `${req.headers.get("origin") || "https://digitalxfame.lovable.app"}/wallet?status=success`,
      cancelUrl: `${req.headers.get("origin") || "https://digitalxfame.lovable.app"}/wallet?status=cancelled`,
      webhookUrl: `${supabaseUrl}/functions/v1/binance-webhook`,
    };

    const payload = JSON.stringify(orderData);
    const signaturePayload = `${timestamp}\n${nonce}\n${payload}\n`;
    const signature = createHmac("sha512", binanceSecretKey)
      .update(signaturePayload)
      .digest("hex")
      .toUpperCase();

    console.log("Creating Binance Pay order:", { merchantTradeNo, amount, currency });

    const response = await fetch("https://bpay.binanceapi.com/binancepay/openapi/v2/order", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "BinancePay-Timestamp": timestamp.toString(),
        "BinancePay-Nonce": nonce,
        "BinancePay-Certificate-SN": binanceApiKey,
        "BinancePay-Signature": signature,
      },
      body: payload,
    });

    const result = await response.json();
    console.log("Binance Pay response:", result);

    if (result.status !== "SUCCESS") {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: result.errorMessage || "Failed to create payment order" 
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Store pending transaction
    const serviceClient = createClient(
      supabaseUrl,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Get current balance
    const { data: wallet } = await serviceClient
      .from("wallets")
      .select("balance")
      .eq("user_id", userId)
      .single();

    await serviceClient.from("transactions").insert({
      user_id: userId,
      type: "deposit",
      amount: amount,
      balance_after: (wallet?.balance || 0),
      payment_method: "binance",
      payment_reference: result.data.prepayId,
      status: "pending",
      description: `Binance Pay deposit - ${merchantTradeNo}`,
    });

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          checkoutUrl: result.data.checkoutUrl,
          prepayId: result.data.prepayId,
          merchantTradeNo,
        },
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error creating Binance order:", error);
    const errorMessage = error instanceof Error ? error.message : "Internal error";
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

function generateNonce(length = 32): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}
