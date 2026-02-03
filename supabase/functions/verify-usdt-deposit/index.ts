import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Constants
const USDT_CONTRACT = "0x55d398326f99059fF775485246999027B3197955";
const WALLET_ADDRESS = "0xA07b34C582F31e70110C59faD70C0395a5BD339f";

interface BSCScanTokenTx {
  hash: string;
  from: string;
  to: string;
  value: string;
  tokenSymbol: string;
  contractAddress: string;
  confirmations: string;
  timeStamp: string;
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { txHash } = await req.json();

    // Validate txHash format
    if (!txHash || typeof txHash !== "string") {
      return new Response(
        JSON.stringify({ success: false, error: "Transaction hash is required" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const cleanTxHash = txHash.trim().toLowerCase();
    if (!/^0x[a-f0-9]{64}$/i.test(cleanTxHash)) {
      return new Response(
        JSON.stringify({ success: false, error: "Invalid transaction hash format" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get auth token from request
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ success: false, error: "Authorization required" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get user from token
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    
    if (userError || !user) {
      return new Response(
        JSON.stringify({ success: false, error: "Invalid user session" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check if txHash already used
    const { data: existingTx } = await supabase
      .from("transactions")
      .select("id")
      .eq("payment_reference", cleanTxHash)
      .single();

    if (existingTx) {
      return new Response(
        JSON.stringify({ success: false, error: "This transaction has already been claimed" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Fetch from BSCScan API
    const bscscanApiKey = Deno.env.get("BSCSCAN_API_KEY");
    if (!bscscanApiKey) {
      console.error("BSCSCAN_API_KEY not configured");
      return new Response(
        JSON.stringify({ success: false, error: "Server configuration error" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const bscscanUrl = `https://api.bscscan.com/api?module=account&action=tokentx&address=${WALLET_ADDRESS}&contractaddress=${USDT_CONTRACT}&startblock=0&endblock=99999999&sort=desc&apikey=${bscscanApiKey}`;

    console.log("Fetching from BSCScan for wallet:", WALLET_ADDRESS);
    const bscscanResponse = await fetch(bscscanUrl);
    const bscscanData = await bscscanResponse.json();

    console.log("BSCScan response status:", bscscanData.status, "message:", bscscanData.message);

    if (bscscanData.status !== "1" || !bscscanData.result) {
      return new Response(
        JSON.stringify({ success: false, error: "Unable to verify transaction. Please try again later." }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Find matching transaction
    const transactions: BSCScanTokenTx[] = bscscanData.result;
    const matchingTx = transactions.find(
      (tx) => tx.hash.toLowerCase() === cleanTxHash
    );

    if (!matchingTx) {
      return new Response(
        JSON.stringify({ success: false, error: "Transaction not found. Please check the hash and try again." }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Found matching transaction:", matchingTx.hash);

    // Validate transaction
    if (matchingTx.to.toLowerCase() !== WALLET_ADDRESS.toLowerCase()) {
      return new Response(
        JSON.stringify({ success: false, error: "This transaction was not sent to our wallet" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (matchingTx.tokenSymbol !== "USDT") {
      return new Response(
        JSON.stringify({ success: false, error: "Only USDT deposits are accepted" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (parseInt(matchingTx.confirmations) < 1) {
      return new Response(
        JSON.stringify({ success: false, error: "Please wait for transaction confirmation" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Calculate amount (USDT has 18 decimals on BSC)
    const depositAmount = parseFloat(matchingTx.value) / 1e18;
    
    if (depositAmount < 5) {
      return new Response(
        JSON.stringify({ success: false, error: `Minimum deposit is $5. You sent $${depositAmount.toFixed(2)}` }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Deposit amount:", depositAmount);

    // Get user's wallet
    const { data: wallet, error: walletError } = await supabase
      .from("wallets")
      .select("balance, total_deposited")
      .eq("user_id", user.id)
      .single();

    if (walletError) {
      console.error("Wallet fetch error:", walletError);
      return new Response(
        JSON.stringify({ success: false, error: "Failed to fetch wallet" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const newBalance = (wallet?.balance || 0) + depositAmount;
    const newTotalDeposited = (wallet?.total_deposited || 0) + depositAmount;

    // Update wallet
    const { error: updateError } = await supabase
      .from("wallets")
      .update({
        balance: newBalance,
        total_deposited: newTotalDeposited,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", user.id);

    if (updateError) {
      console.error("Wallet update error:", updateError);
      return new Response(
        JSON.stringify({ success: false, error: "Failed to update wallet" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create transaction record
    const { error: txError } = await supabase.from("transactions").insert({
      user_id: user.id,
      type: "deposit",
      amount: depositAmount,
      balance_after: newBalance,
      payment_method: "usdt_bep20",
      payment_reference: cleanTxHash,
      status: "completed",
      description: `USDT BEP20 deposit verified - TxHash: ${cleanTxHash.slice(0, 10)}...`,
    });

    if (txError) {
      console.error("Transaction insert error:", txError);
      // Don't fail - wallet already updated
    }

    console.log(`Successfully credited $${depositAmount} to user ${user.id}`);

    return new Response(
      JSON.stringify({
        success: true,
        amount: depositAmount,
        message: `$${depositAmount.toFixed(2)} credited to your wallet!`,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in verify-usdt-deposit:", error);
    return new Response(
      JSON.stringify({ success: false, error: "An unexpected error occurred" }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
