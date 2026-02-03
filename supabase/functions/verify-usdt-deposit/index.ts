import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Constants
const USDT_CONTRACT = "0x55d398326f99059fF775485246999027B3197955";
const WALLET_ADDRESS = "0xA07b34C582F31e70110C59faD70C0395a5BD339f";
// ERC20 Transfer event topic: keccak256("Transfer(address,address,uint256)")
const TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
// Public BNB Smart Chain RPC endpoints
const BNB_RPC_ENDPOINTS = [
  "https://bsc-dataseed.binance.org/",
  "https://bsc-dataseed1.binance.org/",
  "https://bsc-dataseed2.binance.org/",
  "https://bsc-dataseed3.binance.org/",
  "https://bsc-dataseed4.binance.org/",
];

async function fetchFromRPC(method: string, params: unknown[]): Promise<unknown> {
  for (const rpcUrl of BNB_RPC_ENDPOINTS) {
    try {
      const response = await fetch(rpcUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method,
          params,
        }),
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.result !== undefined) {
          return data.result;
        }
      }
    } catch (e) {
      console.log(`RPC ${rpcUrl} failed, trying next...`);
    }
  }
  return null;
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { txHash, claimedAmount } = await req.json();

    // Validate txHash format
    if (!txHash || typeof txHash !== "string") {
      return new Response(
        JSON.stringify({ success: false, error: "Transaction hash is required" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate claimed amount
    if (!claimedAmount || typeof claimedAmount !== "number" || claimedAmount < 1) {
      return new Response(
        JSON.stringify({ success: false, error: "Valid amount is required (minimum $1)" }),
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

    console.log("Fetching transaction receipt from BNB RPC for:", cleanTxHash);
    
    // Use direct RPC call to get transaction receipt
    const receipt = await fetchFromRPC("eth_getTransactionReceipt", [cleanTxHash]) as {
      status?: string;
      logs?: Array<{
        address?: string;
        topics?: string[];
        data?: string;
      }>;
    } | null;
    
    if (!receipt) {
      // Try to get the transaction to see if it exists but is pending
      const tx = await fetchFromRPC("eth_getTransactionByHash", [cleanTxHash]);
      
      if (!tx) {
        console.log("Transaction not found on blockchain");
        return new Response(
          JSON.stringify({ success: false, error: "Transaction not found on blockchain. Please check the hash and try again." }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      // Transaction exists but not yet confirmed
      return new Response(
        JSON.stringify({ success: false, error: "Transaction is pending confirmation. Please wait a few minutes and try again." }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Receipt received, status:", receipt.status);

    // Check if transaction was successful (status = 0x1)
    if (receipt.status !== "0x1") {
      console.log("Transaction failed on blockchain, status:", receipt.status);
      return new Response(
        JSON.stringify({ success: false, error: "Transaction failed on blockchain" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Parse logs to find USDT transfer to our wallet
    const txLogs = receipt.logs || [];
    let depositAmount = 0;
    let foundValidTransfer = false;

    console.log("Parsing", txLogs.length, "logs from transaction");

    for (const log of txLogs) {
      // Check if it's from USDT contract and is a Transfer event
      if (log.address?.toLowerCase() === USDT_CONTRACT.toLowerCase() && 
          log.topics && log.topics[0] === TRANSFER_TOPIC && log.topics.length >= 3) {
        
        // topics[2] is the 'to' address (padded to 32 bytes)
        const toAddress = "0x" + log.topics[2].slice(26).toLowerCase();
        
        console.log("Found USDT transfer, to address:", toAddress, "our wallet:", WALLET_ADDRESS.toLowerCase());
        
        if (toAddress === WALLET_ADDRESS.toLowerCase()) {
          // Parse the value from data (hex string)
          const valueHex = log.data || "0x0";
          const valueBigInt = BigInt(valueHex);
          // USDT on BSC has 18 decimals
          depositAmount = Number(valueBigInt) / 1e18;
          foundValidTransfer = true;
          console.log("Found USDT transfer to our wallet:", depositAmount, "USDT");
          break;
        }
      }
    }

    if (!foundValidTransfer) {
      console.log("No valid USDT transfer found to our wallet. Logs:", JSON.stringify(txLogs.slice(0, 3)));
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: "This transaction does not contain a USDT transfer to our wallet address. Please ensure you sent USDT (BEP20) to the correct address." 
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (depositAmount < 1) {
      return new Response(
        JSON.stringify({ success: false, error: `Minimum deposit is $1. You sent $${depositAmount.toFixed(2)}` }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate that claimed amount matches blockchain amount (with small tolerance for rounding)
    const tolerance = 0.01; // $0.01 tolerance
    if (Math.abs(depositAmount - claimedAmount) > tolerance) {
      console.log(`Amount mismatch! Claimed: $${claimedAmount}, Blockchain: $${depositAmount}`);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: `Amount mismatch! You claimed $${claimedAmount.toFixed(2)} but blockchain shows $${depositAmount.toFixed(2)}. Enter the exact amount you sent.` 
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Deposit amount verified:", depositAmount);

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
