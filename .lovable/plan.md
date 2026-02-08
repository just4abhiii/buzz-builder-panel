

# Cashfree Payment Gateway Integration Plan

## Overview
Cashfree payment gateway ko USDT deposit ke saath Add Funds section mein integrate karna hai. Users ko dono options milenge - UPI/Cards/Net Banking (Cashfree) aur USDT Crypto (existing).

---

## What You'll Get

| Feature | Description |
|---------|-------------|
| **Payment Methods** | UPI, Debit/Credit Cards, Net Banking |
| **Currency** | INR (Indian Rupees) |
| **Auto Credit** | Webhook-based instant wallet update |
| **Security** | HMAC-SHA256 signature verification |
| **User Experience** | Cashfree hosted checkout popup |

---

## Implementation Steps

### Step 1: Add Cashfree API Secrets

Two secrets needed from your Cashfree dashboard:
- `CASHFREE_APP_ID` - Your App ID (TEST10983839ff255a342d0cbfb6f2f4938389O1)
- `CASHFREE_SECRET_KEY` - Your Secret Key (cfsk_ma_test_de5af68360ab874f92082f20e524342e_aec31832)

**Note**: These are TEST credentials. For production, use Production keys from Cashfree dashboard.

---

### Step 2: Create Edge Functions

#### A. `cashfree-create-order/index.ts`
Creates payment order with Cashfree API:
- Validates user authentication
- Calls Cashfree POST `/pg/orders` API
- Returns `payment_session_id` for checkout
- Creates pending transaction record

**API Details:**
```text
POST https://sandbox.cashfree.com/pg/orders  (TEST)
POST https://api.cashfree.com/pg/orders      (PRODUCTION)

Headers:
- x-client-id: APP_ID
- x-client-secret: SECRET_KEY
- x-api-version: 2023-08-01
- Content-Type: application/json

Body:
- order_amount: Amount in INR
- order_currency: "INR"
- customer_details: { customer_id, customer_phone, customer_email }
- order_meta: { return_url, notify_url }
```

#### B. `cashfree-webhook/index.ts`
Handles payment success/failure webhooks:
- Verifies webhook signature using HMAC-SHA256
- Signature format: `Base64(HMAC-SHA256(timestamp + rawBody, secretKey))`
- Updates wallet balance on success
- Creates completed transaction record

**Webhook Headers:**
- `x-webhook-signature` - Signature to verify
- `x-webhook-timestamp` - Timestamp for verification

---

### Step 3: Update Wallet UI

#### A. Payment Method Tabs
Add tabs to switch between payment methods:
```text
+------------------------------------------+
|  [ UPI / Cards ]    [ USDT Crypto ]      |
+------------------------------------------+
```

#### B. `CashfreeDepositCard.tsx` Component
New component for Cashfree deposits:
- Amount input with quick select buttons (₹100, ₹500, ₹1000, ₹5000)
- Phone number input (required by Cashfree)
- "Pay Now" button that opens Cashfree checkout
- Loading state during checkout

---

### Step 4: Set Webhook URL in Cashfree Dashboard

After implementation, configure webhook in Cashfree Merchant Dashboard:
- **URL**: `https://ktqocmffxzgkpdgckbfc.supabase.co/functions/v1/cashfree-webhook`
- **Events**: Payment Success, Payment Failed

---

## Files to Create

| File | Purpose |
|------|---------|
| `supabase/functions/cashfree-create-order/index.ts` | Create Cashfree payment order |
| `supabase/functions/cashfree-webhook/index.ts` | Handle payment webhooks |
| `src/components/wallet/CashfreeDepositCard.tsx` | Cashfree deposit UI |
| `src/components/wallet/PaymentMethodTabs.tsx` | Toggle between USDT and Cashfree |
| `src/hooks/useCashfreeDeposit.ts` | Hook for Cashfree deposit logic |

## Files to Modify

| File | Changes |
|------|---------|
| `src/pages/Wallet.tsx` | Add payment method tabs |
| `supabase/config.toml` | Add new edge function configs |

---

## Payment Flow

```text
User clicks "Pay Now"
      ↓
Frontend calls cashfree-create-order
      ↓
Edge function creates order via Cashfree API
      ↓
Returns payment_session_id
      ↓
Frontend loads Cashfree JS SDK checkout
      ↓
User completes payment (UPI/Card/NetBanking)
      ↓
Cashfree sends webhook to cashfree-webhook
      ↓
Verify signature + Update wallet balance
      ↓
User redirected to /wallet?status=success
      ↓
Toast shows "Payment successful!"
```

---

## UI Design Preview

```text
+----------------------------------------------------------+
|  ADD FUNDS                                                |
+----------------------------------------------------------+
|  Select Payment Method:                                   |
|                                                           |
|  [█ UPI / Cards █]    [ USDT Crypto ]                    |
|                                                           |
+----------------------------------------------------------+

+----------------------------------------------------------+
|  💳 Pay with Cashfree                                     |
|                                                           |
|  Amount (INR): [___________]                              |
|                                                           |
|  Quick amounts:                                           |
|  [₹100] [₹500] [₹1000] [₹5000] [₹10000]                  |
|                                                           |
|  Phone Number: [+91 __________] (for payment receipt)    |
|                                                           |
|  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━        |
|                                                           |
|  Supported Methods:                                       |
|  [UPI] [Cards] [Net Banking] [Wallets]                   |
|                                                           |
|  [ 🚀 Pay ₹500 ]                                         |
|                                                           |
|  🔒 Secured by Cashfree                                  |
+----------------------------------------------------------+
```

---

## Security Features

1. **Webhook Signature Verification**
   - HMAC-SHA256 with Base64 encoding
   - Prevents fake webhook attacks

2. **Duplicate Payment Prevention**
   - Check if order_id already processed
   - Idempotent wallet updates

3. **Amount Validation**
   - Verify webhook amount matches order amount
   - Prevents manipulation

4. **HTTPS Only**
   - All API calls over secure connection

---

## TEST vs PRODUCTION

| Environment | API URL | Credentials Prefix |
|-------------|---------|-------------------|
| **Sandbox (TEST)** | `sandbox.cashfree.com` | `TEST...` |
| **Production** | `api.cashfree.com` | Production App ID |

Currently using TEST credentials. For live payments:
1. Get Production credentials from Cashfree
2. Update secrets with Production keys
3. Change API URL in edge function

---

## Summary

| Step | Action |
|------|--------|
| 1 | Add `CASHFREE_APP_ID` and `CASHFREE_SECRET_KEY` secrets |
| 2 | Create `cashfree-create-order` edge function |
| 3 | Create `cashfree-webhook` edge function |
| 4 | Create Cashfree deposit UI components |
| 5 | Update Wallet page with payment tabs |
| 6 | Configure webhook URL in Cashfree dashboard |
| 7 | Test end-to-end payment flow |

Ready to implement? Approve karein!

