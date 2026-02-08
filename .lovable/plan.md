
## What’s happening (root cause)
1. **In-app QR (mobile) tabhi dikhega jab backend se `qrCode` aaye.**  
   Abhi backend se `qrCode = null` aa raha hai.

2. Backend logs me clear error aa rahi hai:
   - **`s2s_enabled_not_approved`**
   - Message: **“POST/orders/pay is not enabled or approved…”**
   
   Matlab Cashfree account me **server-to-server QR (S2S QR)** feature approve/enabled nahi hai. Isliye **mobile me app ke andar QR generate hi nahi ho sakta**.

3. **PC pe QR isliye dikh raha hai** kyunki desktop hosted checkout UI me QR show hota hai.  
   **Phone pe hosted checkout** often QR hide karta hai aur direct **UPI app / intent** flow ko priority deta hai (Cashfree ka mobile UI behavior).

4. “Open hone me time lag raha” ka main reason:
   - `cashfree-create-order` function abhi **2 API calls** karta hai:
     1) create order  
     2) QR session (`/orders/sessions`) – jo **fail** ho rahi hai (feature_not_enabled)  
   Ye extra call **delay** badha rahi hai.

---

## Goal
- Mobile pe **fast open** + **reliable payment** (QR na ho to bhi).
- Agar future me Cashfree S2S QR approve ho jaye, tab **in-app QR** automatically support ho jaye.

---

## Changes we’ll make (high level)
### A) Backend (payment create) ko fast + conditional QR
**File:** `supabase/functions/cashfree-create-order/index.ts`

1. Request body me ek optional flag add karenge:
   - `wantQr: boolean` (default `false`)
2. **QR session call (`/orders/sessions`) sirf tab karenge** jab `wantQr === true`.
3. Agar QR call pe `s2s_enabled_not_approved` aaye:
   - `qrCode` ko `null` hi rakhenge
   - response me `qrUnavailableReason` (human-readable) bhej denge, taaki UI user ko clear message dikha sake.
4. (Optional but recommended) QR call pe **short timeout** (AbortController, e.g. 2–3 sec) lagayenge taaki network slow ho to bhi order create slow na ho.

**Result:** Mobile/desktop dono me order creation **faster** hoga, aur “QR generate” path only when needed.

---

### B) Frontend: Mobile UX ko reality-based + quick
**Files:**
- `src/hooks/useCashfreeDeposit.ts`
- `src/components/wallet/CashfreeDepositCard.tsx`

1. `createOrder()` invoke me `wantQr` pass karenge:
   - Default: `wantQr = false` (fastest)
   - UI me mobile user ke liye ek option:
     - “Show QR in-app (requires approval)”  
     - Agar user enable kare tab `wantQr = true`.

2. Mobile pe agar `order.qrCode` **null** ho:
   - QR block ki jagah clearly dikhayenge:
     - “Mobile QR currently not available. Pay using UPI apps / open payment page.”
   - Spinner me “Opening…” stuck feel na ho isliye:
     - Primary CTA: **Open Payment Page**
     - Secondary CTA: **I’ve Made Payment** (verify)

3. “Open Payment Page” ko faster banayenge:
   - Mobile pe SDK (`startCashfreeCheckout`) kabhi-kabhi slow feel hota hai (script + init).
   - Isliye mobile pe **direct `order.paymentLink` redirect** option add karenge (fastest open):
     - `window.location.assign(order.paymentLink)`
   - Desktop pe existing SDK flow keep.

---

### C) Return after payment: auto-verify (so user ko confirmation mile)
Abhi `/wallet?order_id=...` aata hai but wallet page / deposit card **auto-verify** nahi karti.

We’ll add:
1. Wallet page load par (ya CashfreeDepositCard mount par) URL me `order_id` detect.
2. One-time `cashfree-verify-order` call karke:
   - success ho to toast + wallet/transactions refresh
   - phir URL se `order_id` remove (clean URL)

**Result:** Mobile redirect ke baad user wapas aate hi “credited” quickly show ho jayega.

---

## What user will see after fix
- **PC:** same as before (QR hosted checkout me).
- **Phone:**
  - Payment page **jaldi open** hoga.
  - Agar Cashfree S2S QR approve nahi hai, to app me QR “missing” ki jagah **clear message + working buttons** milenge.
  - Payment complete karke wapas aate hi app **auto-verify** karke wallet update dikha degi.

---

## Important note (non-code requirement)
Agar aapko *true in-app UPI QR* mobile pe chahiye (scan-with-another-device style), to Cashfree se **S2S UPI QR approval** chahiye.  
Code side se hum already ready kar denge (wantQr path), but approval ke bina QR payload aayega hi nahi.

---

## Testing checklist (end-to-end)
1. **Mobile:** ₹10 deposit → payment link instantly open → payment complete → return → auto-verify → wallet credited.
2. **Desktop:** ₹10 deposit → checkout open → QR visible → payment complete → wallet credited.
3. Slow network test: order create still quick (QR call skipped by default).
