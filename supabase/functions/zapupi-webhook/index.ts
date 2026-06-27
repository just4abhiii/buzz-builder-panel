// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const ZAP_KEY = Deno.env.get("ZAPUPI_ZAP_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    if (!ZAP_KEY) throw new Error("ZAPUPI_ZAP_KEY missing");

    let payload: any = {};
    try {
      const ct = req.headers.get("content-type") || "";
      if (ct.includes("application/json")) payload = await req.json();
      else {
        const form = await req.formData();
        payload = Object.fromEntries(form.entries());
      }
    } catch {
      payload = {};
    }

    const order_id: string | undefined =
      payload?.order_id || payload?.client_order_id || payload?.data?.order_id;

    if (!order_id) {
      return new Response(JSON.stringify({ ok: true, ignored: "no order_id" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // MANDATORY re-verification against ZapUPI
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

    const admin = createClient(SUPABASE_URL, SERVICE_KEY);

    if (status === "success" || status === "completed" || status === "paid") {
      const { data, error } = await admin.rpc("credit_wallet_zapupi", {
        p_order_id: order_id,
        p_utr: utr ?? null,
        p_gateway_order_id: gw_order_id ?? null,
        p_gateway_response: verify ?? {},
      });
      if (error) console.error("credit rpc error", error);
      else console.log("zapupi credited", order_id, data);
    } else if (status === "failed" || status === "timeout" || status === "expired") {
      await admin.from("zapupi_deposits").update({
        status: status === "timeout" ? "timeout" : "failed",
        gateway_response: verify,
        updated_at: new Date().toISOString(),
      }).eq("order_id", order_id).neq("status", "success");
    }

    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("zapupi-webhook error", e);
    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
