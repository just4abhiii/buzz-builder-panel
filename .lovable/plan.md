
# Ultra-Fast Order System + Per-Service Link Protection

## Problem Analysis
1. **Order Button Delay**: Currently when clicking "Order Now", the system:
   - Checks for active orders on the same link (any service)
   - Fetches wallet balance
   - Updates wallet
   - Creates order in database
   - Creates transaction record
   - Calls `process-order` Edge Function (fire-and-forget)
   - Then navigates to /orders
   
   This takes ~2-3 seconds due to multiple sequential database calls.

2. **Link Blocking Issue**: Current duplicate check blocks ALL services for a link. User wants:
   - Same service + same link = blocked (until complete)
   - Different service + same link = allowed

## Solution Overview
Make order placement feel **instant** (< 100ms) by using optimistic UI patterns and moving all validations to be done earlier or in parallel.

---

## Technical Implementation

### Phase 1: Optimistic Order Placement (Instant UI)
**File: `src/hooks/useOrders.ts`**

```typescript
// BEFORE: Sequential await calls
// AFTER: Parallel + Optimistic update

mutationFn: async (input) => {
  // 1. Pre-validate link+service duplicate (quick SELECT)
  // 2. Use cached wallet balance (already loaded)
  // 3. INSERT order immediately (no wallet check first)
  // 4. All other operations in background
}
```

Key changes:
1. **Remove wallet balance fetch** - use cached data from React Query
2. **Combine operations** - Single INSERT with wallet deduction via database trigger
3. **Optimistic UI** - Navigate immediately after INSERT, show loading state on Orders page
4. **Background processing** - Transaction record and process-order are already fire-and-forget

### Phase 2: Per-Service Link Blocking
**File: `src/hooks/useOrders.ts`**

Change the duplicate check query from:
```sql
-- BEFORE: Blocks ALL services on this link
.eq("link", input.link)
.in("status", ["pending", "processing"])

-- AFTER: Only blocks SAME service on this link  
.eq("link", input.link)
.eq("service_id", input.service_id)
.in("status", ["pending", "processing"])
```

### Phase 3: Parallel Database Operations
Instead of sequential calls:
```
1. Check duplicates (await)
2. Get wallet (await)  
3. Update wallet (await)
4. Insert order (await)
5. Insert transaction (await)
```

Use parallel execution:
```
1. Check duplicates + Verify cached wallet (parallel, ~50ms)
2. Insert order with wallet deduction (single call, ~50ms)
3. Fire background tasks (no await)
4. Navigate immediately
```

---

## Files to Modify

### 1. `src/hooks/useOrders.ts`
- Change duplicate check to include `service_id`
- Use cached wallet balance instead of fetching
- Make transaction INSERT fire-and-forget
- Navigate before waiting for transaction record

### 2. `src/pages/QuickDripFeed.tsx`
- Show instant "Order Submitted!" toast
- Navigate to /orders within 100ms of click
- Remove any blocking await calls

### 3. `src/pages/NewOrder.tsx`
- Same optimistic pattern as QuickDripFeed
- Instant navigation after click

---

## User Experience After Implementation

1. **Click "Order Now"** → Instant toast "Order placed!" + redirect to /orders (< 100ms)
2. **On /orders page** → Order shows as "Pending" initially
3. **Background** → Provider processes, status updates to "Processing" (auto-refresh already implemented)
4. **Same link, different service** → Can order immediately
5. **Same link, same service** → Shows error "Active order exists for this service on this link"

---

## Error Handling
- If wallet has insufficient funds → Error shown instantly (cached balance check)
- If order INSERT fails → Show error toast, stay on page
- If background processing fails → Order marked "failed", auto-refund triggers (already implemented)

---

## Summary
| Metric | Before | After |
|--------|--------|-------|
| Order button → redirect | 2-3 seconds | < 100ms |
| Same link blocking | All services blocked | Only same service blocked |
| Wallet check | Database fetch | Cached data |
