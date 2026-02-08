
# Cashfree Production Switch Plan

## Current Status: ✅ Already Implemented

Your Cashfree UPI payment system is **already built and functional**! The architecture matches your requirements exactly:

- USDT wallet (InlineDepositCard) = **Untouched**
- INR wallet (CashfreeDepositCard) = **Separate system**
- No mixing of currencies
- Webhook verification with signature
- Idempotency protection against double-credit

---

## Changes Required for PRODUCTION

### 1. Switch from Sandbox to Live API

Update API endpoints from sandbox to production in two edge functions:

| File | Current | New |
|------|---------|-----|
| `cashfree-create-order/index.ts` | sandbox.cashfree.com | api.cashfree.com |
| `cashfree-verify-order/index.ts` | sandbox.cashfree.com | api.cashfree.com |

### 2. Update Minimum Amount

Change minimum from ₹1 to ₹10 in:
- `cashfree-create-order/index.ts` (validation)
- `CashfreeDepositCard.tsx` (UI hint text)

### 3. Verify Live Credentials

Ensure your Cashfree secrets are **LIVE mode keys**:
- `CASHFREE_APP_ID` - Should be production App ID
- `CASHFREE_SECRET_KEY` - Should be production Secret Key

---

## Technical Details

### Files to Modify

```text
supabase/functions/cashfree-create-order/index.ts
  - Line 9: Change API URL to production
  - Line 70: Change minimum amount from 1 to 10

supabase/functions/cashfree-verify-order/index.ts
  - Line 9: Change API URL to production

src/components/wallet/CashfreeDepositCard.tsx
  - Line 240: Update minimum hint text from ₹1 to ₹10
  - Line 293: Update validation from 1 to 10
```

### Changes Summary

| Change | Before | After |
|--------|--------|-------|
| API Base URL | sandbox.cashfree.com/pg | api.cashfree.com/pg |
| Minimum Amount | ₹1 | ₹10 |
| Credentials | Sandbox keys | Live keys (verify these are set) |

---

## What Already Works (No Changes Needed)

- Dynamic UPI QR code generation
- 5-minute expiry timer
- Real-time polling every 5 seconds
- Webhook with HMAC-SHA256 verification
- Idempotency (order_id + payment_reference check)
- Atomic claim pattern (pending → processing → completed)
- INR to USD conversion ($0.012 per ₹1)
- Success/Failed/Expired screens
- UPI app icons display

---

## Wallet Architecture (Already Correct)

```text
┌─────────────────────────────────────────────────────┐
│                    Wallet Page                       │
├─────────────────┬───────────────────────────────────┤
│   UPI (INR)     │         USDT Crypto              │
│   Tab Active    │                                   │
├─────────────────┴───────────────────────────────────┤
│                                                      │
│  ┌──────────────────────────────────────────────┐  │
│  │  CashfreeDepositCard (INR)                    │  │
│  │  - Amount in INR                              │  │
│  │  - UPI QR Code                                │  │
│  │  - Credits wallet in USD                      │  │
│  └──────────────────────────────────────────────┘  │
│                                                      │
│  OR                                                  │
│                                                      │
│  ┌──────────────────────────────────────────────┐  │
│  │  InlineDepositCard (USDT)                     │  │
│  │  - USDT BEP20 address                         │  │
│  │  - Manual TX hash verification                │  │
│  │  - Credits wallet in USD                      │  │
│  └──────────────────────────────────────────────┘  │
│                                                      │
└─────────────────────────────────────────────────────┘
```

Both systems credit the **same wallet table** but via different paths:
- INR: Automatic via Cashfree webhook
- USDT: Manual via blockchain verification

---

## Estimated Time

Simple changes only - approximately **5 minutes** to implement.
