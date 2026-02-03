
# Performance Optimization Plan for Digital Fame

## Problem Analysis

After analyzing the codebase, console logs, and network requests, I've identified several key performance issues causing the website to feel slow:

### Issue 1: forwardRef Warnings (Console Errors)
**Location:** `NewOrder.tsx` and `CurrencySelector.tsx`

The console shows React warnings:
```
Warning: Function components cannot be given refs.
Check the render method of `NewOrder` (at Select)
Check the render method of `CurrencySelector` (at DropdownMenu)
```

**Root Cause:** The `Select` component (from Radix UI) is being used directly without proper ref forwarding. While Radix's `Select.Root` doesn't need a ref, the component exports don't use `forwardRef` for the root wrapper, causing React to throw warnings that consume CPU cycles.

---

### Issue 2: Multiple Parallel API Calls on Page Load
**Location:** `DashboardLayout.tsx` and various hooks

Every time a dashboard page loads, these queries run in parallel:
- `useWallet()` - wallet balance
- `useOrdersCount()` - orders count  
- `useProfile()` - user profile
- `useCurrencies()` - currency settings
- `useIsAdmin()` - admin role check
- Page-specific data (e.g., `useServices()` on NewOrder)

While queries are cached, the initial waterfall of 6-8 parallel requests creates network congestion.

---

### Issue 3: Heavy Select Dropdown with All Services
**Location:** `NewOrder.tsx` lines 294-312

The service selector renders ALL filtered services (potentially hundreds) in a single dropdown:
```jsx
{filteredServices.map((s) => (
  <SelectItem key={s.id} value={s.id}>...</SelectItem>
))}
```

This causes:
- Slow dropdown opening (DOM creating hundreds of elements)
- Janky scrolling inside the dropdown
- Memory pressure on mobile devices

---

### Issue 4: No Virtualization for Large Lists
**Location:** `Services.tsx`, `NewOrder.tsx`, `PublicServices.tsx`

Service lists with 50-500+ items render all items to DOM at once, causing:
- Long initial paint time
- Scroll jank
- High memory usage

---

### Issue 5: Unnecessary Re-renders from useMemo Dependencies
**Location:** `NewOrder.tsx`

Multiple useMemo hooks with cascading dependencies:
```jsx
const normalizedQuery = useMemo(() => ..., [searchQuery]);
const filteredServices = useMemo(() => ..., [services, selectedCategory, normalizedQuery]);
const searchResults = useMemo(() => ..., [filteredServices, normalizedQuery]);
```

When `searchQuery` changes, it triggers 3 consecutive recalculations.

---

## Implementation Plan

### Step 1: Fix forwardRef Warnings

**File:** `src/components/CurrencySelector.tsx`

The component already uses forwardRef but the warning comes from how DropdownMenu.Root is used. Need to ensure the ref is properly passed to the outer wrapper div, not the DropdownMenu primitive.

**File:** `src/pages/NewOrder.tsx`

Wrap the Select component usage with forwardRef-compatible pattern or ensure the ref isn't passed where it shouldn't be.

---

### Step 2: Virtualize Service Dropdown in NewOrder

Replace the current Select dropdown with a virtualized list using `react-window` or implement a simple pagination/search-first approach:

**Option A - Search-First Approach (Recommended - No new dependencies):**
```jsx
// Only show services when user types 2+ characters OR selects a category
const filteredServices = useMemo(() => {
  // Don't show any services initially - require search or category selection
  if (selectedCategory === "all" && normalizedQuery.length < 2) {
    return [];
  }
  // ... existing filter logic but limit to 50 results max
  return filtered.slice(0, 50);
}, [services, selectedCategory, normalizedQuery]);
```

**Option B - Replace with Combobox:**
Use a Command/Combobox pattern (already have `cmdk` installed) instead of Select for searchable service selection.

---

### Step 3: Optimize Query Waterfall

**File:** `src/hooks/useProfile.ts`

Combine profile + currencies into a single prefetched query or use React Query's `useQueries` for better batching:

```jsx
// In a new useInitialData hook
export const useInitialDashboardData = () => {
  return useQueries({
    queries: [
      { queryKey: ["profile", user?.id], queryFn: fetchProfile },
      { queryKey: ["wallet", user?.id], queryFn: fetchWallet },
      { queryKey: ["currencies"], queryFn: fetchCurrencies },
    ],
  });
};
```

---

### Step 4: Add Loading Skeleton States

**File:** `src/components/layout/DashboardLayout.tsx`

Show skeleton placeholders while data loads instead of empty states:

```jsx
{!wallet ? (
  <Skeleton className="h-8 w-20" />
) : (
  <span>{formatCurrency(wallet.balance)}</span>
)}
```

---

### Step 5: Implement Service List Virtualization

For the Services page, implement windowed rendering:

**Option A - CSS Content-Visibility:**
```jsx
<div className="content-visibility-auto contain-intrinsic-size-500px">
  <ServiceCard ... />
</div>
```

**Option B - Intersection Observer Lazy Rendering:**
Only render ServiceCards that are in/near viewport.

---

### Step 6: Debounce Search Input

**File:** `src/pages/NewOrder.tsx`

Add debounce to prevent rapid recalculations during typing:

```jsx
const [searchQuery, setSearchQuery] = useState("");
const [debouncedQuery, setDebouncedQuery] = useState("");

useEffect(() => {
  const timer = setTimeout(() => setDebouncedQuery(searchQuery), 150);
  return () => clearTimeout(timer);
}, [searchQuery]);
```

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/pages/NewOrder.tsx` | Virtualize service dropdown, debounce search, limit rendered items |
| `src/components/CurrencySelector.tsx` | Fix forwardRef warning by restructuring DropdownMenu usage |
| `src/pages/Services.tsx` | Add content-visibility CSS for virtualization |
| `src/components/layout/DashboardLayout.tsx` | Add skeleton loading states |
| `src/index.css` | Add content-visibility utility classes |

---

## Expected Results

After implementation:
- No console warnings (cleaner, faster React reconciliation)
- Instant dropdown opening (max 50 items rendered)
- Smoother scrolling on service pages
- Faster initial page load (reduced DOM nodes)
- Better mobile performance

---

## Technical Details

### New Utility: Debounce Hook
```typescript
// src/hooks/useDebounce.ts
import { useState, useEffect } from "react";

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
```

### CSS Virtualization Classes
```css
.virtualize-item {
  content-visibility: auto;
  contain-intrinsic-size: 0 120px;
}
```

---

## Priority Order

1. **High Impact, Low Effort:** Debounce search + limit dropdown items (Step 2A, Step 6)
2. **High Impact, Medium Effort:** Fix forwardRef warnings (Step 1)
3. **Medium Impact:** Add loading skeletons (Step 4)
4. **Future Optimization:** Full virtualization with react-window (if needed after above fixes)
