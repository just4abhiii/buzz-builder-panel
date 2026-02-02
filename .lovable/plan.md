
# Drip-Feed System - Full Working Implementation Plan

## Current Status Analysis

The drip-feed system has all the core components in place but has a few issues causing errors and incomplete functionality:

### What's Already Working:
1. **Order Placement** - `process-order` sends drip-feed orders to providers with `quantity`, `runs`, and `interval` parameters
2. **Order Cancellation** - `cancel-order` handles provider API cancel + local refunds (returns 200 OK for graceful error handling)
3. **Order Editing** - `update-drip-order` uses "cancel and replace" strategy with retry mechanism
4. **Status Checking** - `check-order-status` syncs order status from provider
5. **UI Components** - Quick Drip-Feed page, Orders page, EditOrderDialog all in place

### Issues to Fix:

1. **Provider API URL Configuration** - Need to verify `dripfeedpanel.com/api/v2` is saved correctly in providers table
2. **Error Response Standardization** - Some edge functions still return non-200 status codes causing blank screens
3. **Better User Feedback** - When provider blocks cancel/edit, users need clearer guidance

---

## Implementation Steps

### Step 1: Add/Update Provider Configuration
The user mentioned `dripfeedpanel.com/api/v2` - ensure this provider is properly configured in the database:
- Go to Admin Providers page (`/admin/providers`)
- Add or update provider with:
  - **API URL**: `https://dripfeedpanel.com/api/v2`
  - **API Key**: (user needs to enter their key)
  - **Is Active**: true

### Step 2: Standardize Error Handling in All Edge Functions
Update remaining edge functions that may still return non-200 for business errors:

**Files to update:**
- `supabase/functions/check-order-status/index.ts` - Apply `okError` pattern for consistency
- `supabase/functions/process-order/index.ts` - Already refunds on failure but ensure clean error extraction

**Changes:**
```typescript
// Add helper function for consistent error responses
const okError = (error: string) =>
  new Response(
    JSON.stringify({ success: false, error }),
    { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
```

### Step 3: Improve Cancel Order Logic
Update `cancel-order` to better handle the refund flow:
- If provider says "Cancel unavailable" - show clear message to user
- If order hasn't been sent to provider yet - allow immediate local cancellation
- Calculate proportional refund based on `remains` vs `quantity`

### Step 4: Add Universal Scheduler Support (Optional Enhancement)
For providers without native drip-feed API support, the system already has `execute-drip-run` function. Ensure:
- Cron job is set up to call `execute-drip-run` every 5 minutes (via Supabase scheduled functions or pg_cron)
- `drip_run_logs` table tracks individual run status

### Step 5: UI Improvements
Already done in previous messages:
- Provider Cancel Limited badge in EditOrderDialog
- Inline error banners instead of crashes
- Warning text for active orders

---

## Technical Details

### Provider API Standard (SMM Panel API v2)
The dripfeedpanel.com uses standard SMM Panel API format:

**Place Order (with drip-feed):**
```
POST /api/v2
key=API_KEY&action=add&service=123&link=URL&quantity=100&runs=10&interval=30
```

**Cancel Order:**
```
POST /api/v2
key=API_KEY&action=cancel&order=PROVIDER_ORDER_ID
```
Response: `{"cancel": true}` or `{"error": "Cancel unavailable..."}`

**Check Status:**
```
POST /api/v2
key=API_KEY&action=status&order=PROVIDER_ORDER_ID
```
Response: `{"status": "Processing", "start_count": 100, "remains": 50}`

### Refund Calculation
When cancel is successful:
```javascript
const remainsRatio = order.remains / order.quantity;
const refundAmount = Number(order.price) * remainsRatio;
```

---

## Summary of Code Changes

| File | Change |
|------|--------|
| `supabase/functions/check-order-status/index.ts` | Add `okError` helper, standardize error responses |
| `supabase/functions/process-order/index.ts` | Ensure clean error extraction pattern |
| `supabase/functions/cancel-order/index.ts` | Already updated (return 200 for errors) |
| `supabase/functions/refill-order/index.ts` | Already updated (return 200 for errors) |
| `supabase/functions/update-drip-order/index.ts` | Already updated (return 200 for errors) |

---

## User Action Required

Before testing:
1. **Add Provider**: Go to Admin > Providers
2. **Enter API URL**: `https://dripfeedpanel.com/api/v2`
3. **Enter API Key**: Your dripfeedpanel.com API key
4. **Import Services**: Use "Import Services" to fetch available services from the provider
5. **Test Order**: Place a drip-feed order and verify it appears on provider panel
6. **Test Cancel**: Try cancelling - if provider allows, refund will happen automatically

---

## What This Fixes

After implementation:
- Orders placed on your website will be sent to dripfeedpanel.com
- Cancel on your website will cancel on provider + refund user wallet
- Edit drip-feed will cancel old + create new order at provider
- No more blank screens on any error
- Clear error messages shown to users
