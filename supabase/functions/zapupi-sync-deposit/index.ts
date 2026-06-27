// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
    const ZAP_KEY = Deno.env.get("ZAPUPI_ZAP_KEY");
    if (!ZAP_KEY) throw new Error("ZAPUPI_ZAP_KEY missing");

    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace("Bearer ", "");
    const authed = createClient(SUPABASE_URL, ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data: userData, error: userErr } = await authed.auth.getUser(token);
    if (userErr || !userData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const user = userData.user;

    const body = await req.json().catch(() => ({}));
    const order_id: string | undefined = body?.order_id;
    if (!order_id) {
      return new Response(JSON.stringify({ error: "order_id required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(SUPABASE_URL, SERVICE_KEY);

    const { data: deposit, error: depErr } = await admin
      .from("zapupi_deposits")
      .select("*")
      .eq("order_id", order_id)
      .maybeSingle();

    if (depErr) throw depErr;
    if (!deposit) {
      return new Response(JSON.stringify({ error: "Not found" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (deposit.user_id !== user.id) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (deposit.status === "success") {
      const { data: w } = await admin.from("wallets").select("balance").eq("user_id", user.id).maybeSingle();
      return new Response(JSON.stringify({ status: "success", balance: w?.balance ?? null, new_balance: w?.balance ?? null }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const verifyRes = await fetch("https://pay.zapupi.com/api/order-status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ zap_key: ZAP_KEY, order_id }),
    });
    const verify = await verifyRes.json().catch(() => ({}));
    const status: string =
      (verify?.status || verify?.data?.status || "").toString().toLowerCase();
    const utr: string | undefined =
      verify?.utr || verify?.data?.utr || verify?.txn_id || verify?.data?.txn_id;
    const gw_order_id: string | undefined =
      verify?.gateway_order_id || verify?.data?.gateway_order_id;

    if (status === "success" || status === "completed" || status === "paid") {
      const { data: rpcData, error: rpcErr } = await admin.rpc("credit_wallet_zapupi", {
        p_order_id: order_id,
        p_utr: utr ?? null,
        p_gateway_order_id: gw_order_id ?? null,
        p_gateway_response: verify ?? {},
      });
      if (rpcErr) throw rpcErr;
      return new Response(JSON.stringify({ status: "success", ...rpcData }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ status: status || "pending" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("zapupi-sync-deposit error", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
