# ZapUPI Integration Plan (Cashfree + Binance Removal)

## Scope
- Update only `RESEND_API_KEY` secret (Binance/Cashfree secrets get deleted, not updated).
- Completely remove Cashfree AND Binance Pay code paths (since panel is moving to ZapUPI INR-only).
- Wire up ZapUPI as the single wallet top-up gateway.

---

## Step 1 — Secrets
- Update: `RESEND_API_KEY` (open secure form).
- Add: `ZAPUPI_ZAP_KEY` (user pastes from https://pay.zapupi.com → API).
- Delete: `BINANCE_API_KEY`, `BINANCE_SECRET_KEY`, `BSCSCAN_API_KEY`, `CASHFREE_APP_ID`, `CASHFREE_SECRET_KEY`.

## Step 2 — Code Cleanup
Remove:
- Edge functions: `binance-create-order`, `binance-webhook`, `verify-usdt-deposit`, और कोई भी `cashfree-*` function अगर मिला।
- Hooks: `useBinanceDeposit.ts`.
- Components: `BinanceDepositDialog.tsx`, `InlineDepositCard.tsx` (Binance/USDT version)।
- `src/pages/Wallet.tsx` से Binance/USDT/Cashfree UI sections।
- कोई SDK dep (cashfree-pg आदि) `package.json` से।

Verify: `grep -ri "binance\|cashfree\|bscscan\|usdt"` → zero functional matches।

## Step 3 — Database Migration
नया table `zapupi_deposits` (id, user_id, order_id UNIQUE, amount_inr CHECK 50–100000, status, utr, gateway_order_id, payment_url, gateway_response jsonb, credited_at, timestamps)। 
- Grants: `SELECT` to authenticated, `ALL` to service_role (no write to authenticated)।
- RLS: users देख सकते हैं only own rows; writes only via service_role।
- SECURITY DEFINER RPC `credit_wallet_zapupi(order_id, utr, gateway_order_id, response)` with `pg_advisory_xact_lock` to prevent double-credit; updates wallet + inserts `transactions` row। EXECUTE granted only to `service_role`।

## Step 4 — Edge Functions (3)

1. **`zapupi-create-order`** (JWT verified in-code)
   - Validate amount 50–100000 (server-side)।
   - `order_id = "ZAP_" + crypto.randomUUID()`।
   - Insert pending row via service_role।
   - POST `https://pay.zapupi.com/api/create-order` with `zap_key`, webhook/success/failed/timeout URLs।
   - Return `{ order_id, payment_url }`।

2. **`zapupi-webhook`** (public, no JWT)
   - Parse body → re-verify with `https://pay.zapupi.com/api/order-status` (zap_key + order_id)।
   - Only on confirmed success call `credit_wallet_zapupi` RPC।
   - Always return 200 (idempotent)।

3. **`zapupi-sync-deposit`** (JWT)
   - Verify ownership (`user_id = auth.uid()`)।
   - Hit status API → if success → call credit RPC → return new wallet balance।

CORS headers on all। 200-OK error envelope पर stick करूंगा (project rule)।

## Step 5 — Frontend
`ZapUpiDepositCard.tsx` (replaces Binance card on `/wallet`):
- INR amount input (₹50–₹1,00,000) + quick buttons (100/500/1000/2000/5000)।
- Pay Now → invoke `zapupi-create-order` → `window.location = payment_url`।
- On `/wallet?status=success&zapupi_order_id=…` mount: auto-call `zapupi-sync-deposit`, toast, refresh wallet via React Query invalidation।
- Optimistic UI rules respected (no spinner on button)।

## Step 6 — Security Hardening
- RLS lockdown (writes service-role only)।
- Wallet credit सिर्फ RPC से, frontend कभी `wallets.balance` touch नहीं करता।
- Advisory lock + UNIQUE `order_id` → no double credit, no replay।
- Webhook payload trust नहीं, हर बार status API re-verify।
- `zap_key` केवल edge env में।

## Step 7 — Test (मैं खुद verify करूंगा)
- `grep` clean check।
- `supabase--curl_edge_functions` से create-order test (small amount)।
- Fake webhook (random order_id) → `not_found`।
- Build + tsgo pass।

---

## Open Questions
1. **`BSCSCAN_API_KEY`** भी हटा दूं (Binance USDT verification के लिए था)? Plan में हटाना मान रहा हूँ।
2. क्या existing Binance/USDT pending transactions DB में हैं जिन्हें archive करना है, या सीधे drop / छोड़ दें (transactions table common है, अलग cashfree/binance table नहीं है)?
3. **Telegram admin alert** webhook में चाहिए? अगर हाँ — `TELEGRAM_BOT_TOKEN` + `TELEGRAM_ADMIN_CHAT_ID` secrets भी add करवाने पड़ेंगे। फिलहाल plan में optional मान के skip कर रहा हूँ; बोलो तो जोड़ दूँ।
4. **Return URLs**: ZapUPI से वापस `/wallet?status=…&zapupi_order_id=…` पर redirect करूँ (frontend route) — confirm।
