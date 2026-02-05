
# Combo Services Fast Loading Fix

## Problem
Combo page "Loading bundles..." state shows for too long because the `useComboServices` hook is missing performance optimizations that other hooks (like `useServices`) already have.

## Solution
Apply the same caching and performance patterns used across the app to the combo services hook.

---

## Changes

### 1. Optimize `useComboServices` Hook
**File:** `src/hooks/useComboServices.ts`

Add these optimizations to the `useComboServices` query:
- `gcTime: 600_000` (10 minutes cache retention)
- `refetchOnWindowFocus: false`
- `refetchOnMount: false`  
- `refetchOnReconnect: false`
- `placeholderData: (prev) => prev` (prevents loading flicker)
- `retry: 1` (faster failure)

Same optimizations applied to `useAdminComboServices`.

### 2. Before vs After

```text
BEFORE:
┌──────────────────────┐
│ User clicks Combo    │
│ → Loading spinner    │  ← 1-2 seconds wait
│ → Data fetches       │
│ → UI renders         │
└──────────────────────┘

AFTER:
┌──────────────────────┐
│ User clicks Combo    │
│ → Previous data shown│  ← INSTANT
│ → Background refetch │
│ → Silent update      │
└──────────────────────┘
```

---

## Technical Details

The key fix is adding `placeholderData: (prev) => prev` which:
1. Shows cached data immediately while refetching
2. Updates silently when new data arrives
3. No loading spinner on revisits

Combined with `refetchOnMount: false`, users won't see loading state when navigating back to the Combo page.
