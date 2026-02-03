

# Plan: Global Sequential Order ID System

## Current Problem

Abhi Order ID UUID hai (`e7e20b63`, `33a86389`, etc.) jo:
1. Random hai - koi sequence nahi
2. Display ke liye orders array index use ho raha hai (per-user basis)
3. Global sequential numbering nahi hai

**Expected Behavior:**
- User A: Orders #1, #2, #3, #4, #5
- User B: Orders #6, #7, #8  
- User A next order: #9 (not #6 from their perspective)

## Solution Overview

Database mein ek naya column `order_number` add karenge jo:
1. **Global sequential** - sabke liye same sequence
2. **Auto-increment** - database level pe guaranteed
3. **Unique** - duplicate nahi hoga

## Technical Implementation

### Step 1: Database Migration

Add `order_number` column to orders table:

```sql
-- Add serial column for sequential order numbering
ALTER TABLE public.orders 
ADD COLUMN order_number SERIAL;

-- Create unique index for fast lookups
CREATE UNIQUE INDEX orders_order_number_idx ON public.orders(order_number);

-- Backfill existing orders with sequential numbers based on created_at
WITH numbered_orders AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY created_at ASC) as seq
  FROM public.orders
)
UPDATE public.orders o
SET order_number = no.seq
FROM numbered_orders no
WHERE o.id = no.id;

-- Reset sequence to continue from max
SELECT setval(
  pg_get_serial_sequence('public.orders', 'order_number'),
  COALESCE((SELECT MAX(order_number) FROM public.orders), 0)
);
```

### Step 2: Update Types Interface

```typescript
// src/hooks/useOrders.ts
export interface Order {
  id: string;
  order_number: number;  // New field
  // ... rest remains same
}
```

### Step 3: Update Frontend Components

**Files to modify:**

1. **`src/hooks/useOrders.ts`** - Add `order_number` to Order interface

2. **`src/pages/Orders.tsx`** - Use `order.order_number` instead of calculated index:
   - Line 142-143: Remove index calculation
   - Line 247-248: Use `order.order_number`
   - Line 317: Use `order.order_number`

3. **`src/pages/AdminOrders.tsx`** - Display proper order number:
   - Line 187-189, 265-268: Use `order.order_number`

4. **`src/components/orders/OrderCard.tsx`** - Use `orderNumber` prop (already receives it)

5. **`src/hooks/useOrders.ts`** (transaction description):
   - Line 183: Change `Order #${order.id.slice(0, 8)}` to `Order #${order.order_number}`
   - Line 223: Same change for refund description

6. **`src/components/orders/RecentOrdersSidebar.tsx`** - Update if exists

### Step 4: Search Enhancement

Update search to support order number:
```typescript
const matchesSearch = 
  order.order_number.toString().includes(searchQuery) ||
  order.services?.name?.toLowerCase().includes(searchQuery.toLowerCase());
```

## How It Will Work

```text
Database Sequence Flow:
+-------------------+     +-------------------+
| User A places     |     | User B places     |
| order             |     | order             |
+--------+----------+     +--------+----------+
         |                         |
         v                         v
+--------+-------------------------+--------+
|             orders table                  |
|  INSERT → SERIAL auto assigns             |
|  order_number = NEXT VALUE                |
+-------------------------------------------+

Timeline Example:
  User A → Order #1, #2, #3
  User B → Order #4, #5
  User A → Order #6 (continues from global sequence)
  User C → Order #7
```

## Files to Modify

| File | Change |
|------|--------|
| `orders` table | Add `order_number SERIAL` column |
| `src/hooks/useOrders.ts` | Add `order_number` to interface, update transaction descriptions |
| `src/pages/Orders.tsx` | Use `order.order_number` instead of index calculation |
| `src/pages/AdminOrders.tsx` | Display `order.order_number` |
| `src/components/orders/OrderCard.tsx` | Already uses prop - no change needed |
| `src/components/orders/RecentOrdersSidebar.tsx` | Update if it shows order numbers |

## Benefits

1. **Consistent** - Same order number everywhere (user view, admin view, transactions)
2. **Global** - All users share same sequence
3. **Persistent** - Database level, won't change on refresh
4. **Searchable** - Users can search by order number (#123)
5. **No gaps** - SERIAL ensures continuous numbering

## Existing Data

145 existing orders will be backfilled with sequential numbers based on `created_at` timestamp.

