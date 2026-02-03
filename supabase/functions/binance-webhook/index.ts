import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createHmac } from "node:crypto";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, binancepay-timestamp, binancepay-nonce, binancepay-signature, binancepay-certificate-sn",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const binanceSecretKey = Deno.env.get("BINANCE_SECRET_KEY");
    
    if (!binanceSecretKey) {
      console.error("Binance secret key not configured");
      return new Response(
        JSON.stringify({ returnCode: "FAIL", returnMessage: "Configuration error" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const timestamp = req.headers.get("binancepay-timestamp");
    const nonce = req.headers.get("binancepay-nonce");
    const signature = req.headers.get("binancepay-signature");
    const body = await req.text();

    console.log("Binance webhook received:", { timestamp, nonce, body: body.substring(0, 200) });

    // Verify signature
    if (timestamp && nonce && signature) {
      const signaturePayload = `${timestamp}\n${nonce}\n${body}\n`;
      const expectedSignature = createHmac("sha512", binanceSecretKey)
        .update(signaturePayload)
        .digest("hex")
        .toUpperCase();

      // Simple string comparison for signature verification
      if (signature.toUpperCase() !== expectedSignature) {
        console.error("Invalid webhook signature");
        return new Response(
          JSON.stringify({ returnCode: "FAIL", returnMessage: "Invalid signature" }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    const payload = JSON.parse(body);
    console.log("Webhook payload:", payload);

    // Only process PAY_SUCCESS
    if (payload.bizType !== "PAY" || payload.bizStatus !== "PAY_SUCCESS") {
      console.log("Ignoring non-success webhook:", payload.bizType, payload.bizStatus);
      return new Response(
        JSON.stringify({ returnCode: "SUCCESS", returnMessage: "OK" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const { merchantTradeNo, productType, transactTime } = payload.data;
    const orderAmount = parseFloat(payload.data.orderAmount);

    // Find the pending transaction
    const { data: transaction, error: txError } = await supabase
      .from("transactions")
      .select("*")
      .eq("payment_method", "binance")
      .eq("status", "pending")
      .ilike("description", `%${merchantTradeNo}%`)
      .single();

    if (txError || !transaction) {
      console.error("Transaction not found:", merchantTradeNo, txError);
      return new Response(
        JSON.stringify({ returnCode: "SUCCESS", returnMessage: "Transaction not found but acknowledged" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get current wallet
    const { data: wallet, error: walletError } = await supabase
      .from("wallets")
      .select("*")
      .eq("user_id", transaction.user_id)
      .single();

    if (walletError || !wallet) {
      console.error("Wallet not found:", transaction.user_id);
      return new Response(
        JSON.stringify({ returnCode: "FAIL", returnMessage: "Wallet not found" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const newBalance = (wallet.balance || 0) + orderAmount;
    const newTotalDeposited = (wallet.total_deposited || 0) + orderAmount;

    // Update wallet
    const { error: updateWalletError } = await supabase
      .from("wallets")
      .update({
        balance: newBalance,
        total_deposited: newTotalDeposited,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", transaction.user_id);

    if (updateWalletError) {
      console.error("Failed to update wallet:", updateWalletError);
      return new Response(
        JSON.stringify({ returnCode: "FAIL", returnMessage: "Failed to update wallet" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Update transaction
    await supabase
      .from("transactions")
      .update({
        status: "completed",
        balance_after: newBalance,
      })
      .eq("id", transaction.id);

    // Create notification
    await supabase.from("notifications").insert({
      user_id: transaction.user_id,
      type: "deposit",
      title: "Deposit Successful",
      message: `$${orderAmount.toFixed(2)} has been added to your wallet via Binance Pay.`,
      data: { amount: orderAmount, merchantTradeNo },
    });

    console.log("Deposit processed successfully:", {
      userId: transaction.user_id,
      amount: orderAmount,
      newBalance,
    });

    return new Response(
      JSON.stringify({ returnCode: "SUCCESS", returnMessage: "OK" }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Webhook error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ returnCode: "FAIL", returnMessage: errorMessage }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
