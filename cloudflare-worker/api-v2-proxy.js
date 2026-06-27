/**
 * Cloudflare Worker: koreansmm.com/api/v2 → Supabase Edge Function proxy
 *
 * Deploy steps:
 *  1. Cloudflare Dashboard → Workers & Pages → Create Worker → paste this file.
 *  2. Save & Deploy.
 *  3. Worker → Settings → Triggers → Add Custom Domain (or Route):
 *       Route:  koreansmm.com/api/v2*
 *       Zone:   koreansmm.com
 *     (Requires koreansmm.com DNS to be on Cloudflare — orange-cloud proxied.)
 *  4. Test:
 *       curl -X POST https://koreansmm.com/api/v2 \
 *         -d "key=YOUR_KEY&action=balance"
 *     → must return JSON, not HTML.
 *
 * All reseller traffic (POST form-data, POST JSON, GET) is forwarded
 * 1:1 to the public-api edge function. Response (status, headers, body)
 * is streamed back unchanged so the JSON contract is preserved.
 */

const UPSTREAM = "https://hpgexizalfevgeqnlgcb.functions.supabase.co/public-api";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, apikey, x-client-info",
  "Access-Control-Max-Age": "86400",
};

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS });
    }

    const incoming = new URL(request.url);
    const upstream = new URL(UPSTREAM);
    // Preserve query string (?key=...&action=...).
    upstream.search = incoming.search;

    // Clone headers but drop hop-by-hop / Cloudflare-specific ones.
    const headers = new Headers(request.headers);
    headers.delete("host");
    headers.delete("cf-connecting-ip");
    headers.delete("cf-ray");
    headers.delete("cf-visitor");
    headers.delete("x-forwarded-host");
    headers.delete("x-forwarded-proto");

    const init = {
      method: request.method,
      headers,
      body: ["GET", "HEAD"].includes(request.method) ? undefined : request.body,
      redirect: "follow",
    };

    let upstreamRes;
    try {
      upstreamRes = await fetch(upstream.toString(), init);
    } catch (err) {
      return new Response(
        JSON.stringify({ error: "Upstream unreachable", detail: String(err) }),
        { status: 502, headers: { "Content-Type": "application/json", ...CORS } }
      );
    }

    const resHeaders = new Headers(upstreamRes.headers);
    for (const [k, v] of Object.entries(CORS)) resHeaders.set(k, v);
    // Force JSON content-type if upstream forgot (defensive).
    if (!resHeaders.get("content-type")) {
      resHeaders.set("content-type", "application/json");
    }

    return new Response(upstreamRes.body, {
      status: upstreamRes.status,
      statusText: upstreamRes.statusText,
      headers: resHeaders,
    });
  },
};
