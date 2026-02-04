

# Quick Drip Order Status Fix Plan

## Issue Summary

Aapka Quick Drip order **sahi chal raha hai** provider pe, but status tracking me bug hai.

### Provider Response (Verified):
```json
{ 
  "status": "Active",    // ✅ Drip order chal raha hai
  "runs": "1",           // ✅ 1 run complete ho chuka hai  
  "orders": ["913673253"] // ✅ Individual run ka order ID
}
```

### Current Problem:
1. `"Active"` status humare mapping me nahi hai → status update nahi ho raha properly
2. `runs` field parse nahi ho raha → run progress track nahi ho raha
3. `start_count` = 0 dikha raha hai kyunki drip orders ke liye alag logic chahiye

---

## Technical Fix

### File: `supabase/functions/check-order-status/index.ts`

**Change 1:** Add "Active" status to statusMap
```typescript
const statusMap: Record<string, string> = {
  'Pending': 'pending',
  'In progress': 'processing',
  'Processing': 'processing',
  'Active': 'processing',      // ADD THIS - Drip-feed orders use "Active"
  'Completed': 'completed',
  'Partial': 'partial',
  'Canceled': 'cancelled',
  'Cancelled': 'cancelled',
  'Failed': 'failed',
  'Refunded': 'cancelled',
}
```

**Change 2:** Add drip-feed run tracking
```typescript
// After status update, track drip runs if applicable
if (order.is_drip_feed && providerData.runs) {
  const completedRuns = parseInt(providerData.runs) || 0;
  const deliveredQty = completedRuns * (order.drip_quantity_per_run || 0);
  
  // Update start_count based on delivered quantity
  updateData.start_count = deliveredQty;
  updateData.remains = order.quantity - deliveredQty;
  
  // If all runs completed, mark as completed
  if (completedRuns >= (order.drip_runs || 0)) {
    updateData.status = 'completed';
  }
}
```

**Change 3:** Update ProviderStatusResponse interface
```typescript
interface ProviderStatusResponse {
  status?: string;
  start_count?: number;
  remains?: number;
  charge?: number;
  error?: string;
  runs?: string;           // ADD - Drip-feed completed runs count
  orders?: string[];       // ADD - Individual run order IDs
}
```

---

## Verification After Fix

Order #183 ke liye expected result:
- **Before Fix:** `start_count: 0`, `remains: 49500`, `status: processing`
- **After Fix:** `start_count: 1980` (1 run × 1980), `remains: 47520`, `status: processing`

Jab 25 runs complete honge:
- `start_count: 49500`, `remains: 0`, `status: completed`

---

## Files to Edit

| File | Change |
|------|--------|
| `supabase/functions/check-order-status/index.ts` | Add "Active" status mapping + drip-feed run tracking logic |

