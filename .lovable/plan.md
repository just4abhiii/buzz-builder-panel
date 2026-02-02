

# Plan: Change Drip-Feed from "Batches" to "Quantity per Interval"

## Overview

Currently the drip-feed system asks users to set number of **batches**. The user wants to change this to a simpler model where users set **quantity per interval** - how much to deliver in each time period.

**Current flow:**
- Total quantity: 1000
- Batches: 10
- Interval: 30 min
- Result: 100 per batch, delivered every 30 min

**New flow:**
- Total quantity: 1000  
- Quantity per interval: 100
- Interval: 30 min
- Result: 10 runs (auto-calculated), 100 delivered every 30 min

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/components/orders/DripFeedSection.tsx` | Replace "Batches" with "Quantity" input, remove Delivery Preview |
| `src/hooks/useUserSpeedTemplates.ts` | Change `runs` to `quantity_per_interval` in interface |
| `src/components/settings/CreateSpeedTemplateDialog.tsx` | Replace "Batches" with "Quantity" field |
| `src/components/orders/EditSpeedTemplateDialog.tsx` | Replace "Batches" with "Quantity" field |
| `src/components/settings/SpeedTemplateCard.tsx` | Update display from "Batches" to "Quantity" |
| Database migration | Rename/add column `quantity_per_interval` |

---

## Technical Changes

### 1. DripFeedSection.tsx

**Remove:**
- "Batches" input field
- "Delivery Preview" section (entire block with Per batch, Batches, Every, Total grid)

**Add:**
- "Quantity" input - how much to deliver per interval
- Auto-calculate runs internally: `runs = Math.ceil(totalQuantity / quantityPerInterval)`

**Props change:**
```tsx
// Before
runs: string;
onRunsChange: (runs: string) => void;

// After  
quantityPerInterval: string;
onQuantityPerIntervalChange: (qty: string) => void;
```

### 2. Template System

**Change template structure from:**
```tsx
{
  runs: number;           // e.g., 10 batches
  interval_value: number; // e.g., 30
  interval_unit: "minutes" | "hours" | "days";
}
```

**To:**
```tsx
{
  quantity_per_interval: number;  // e.g., 100 views per interval
  interval_value: number;         // e.g., 30
  interval_unit: "minutes" | "hours" | "days";
}
```

### 3. Quick Presets

**Update default presets:**
```tsx
// Before
{ name: "Fast", runs: 5, interval: 30, unit: "minutes" }

// After
{ name: "Fast", quantityPerInterval: 100, interval: 30, unit: "minutes" }
```

### 4. Order Submission

When placing order, calculate runs from quantity:
```tsx
const runsToSend = Math.ceil(totalQuantity / quantityPerInterval);

await createOrder.mutateAsync({
  drip_runs: runsToSend,
  drip_interval: interval,
  drip_interval_unit: intervalUnit,
});
```

---

## UI Changes

### DripFeedSection New Layout

```text
┌─────────────────────────────────────────┐
│ 🌊 Drip-Feed Delivery           [ON/OFF]│
│    ✨ Natural delivery enabled           │
├─────────────────────────────────────────┤
│ ⚡ Quick Presets                          │
│ ┌─────┐ ┌─────────┐ ┌───────┐            │
│ │Fast │ │ Natural │ │ Safe  │            │
│ │100  │ │  50/2hr │ │25/day │            │
│ └─────┘ └─────────┘ └───────┘            │
│                                          │
│ ⏱️ Custom Settings                        │
│ ┌──────────────┐ ┌──────────────────────┐│
│ │ Quantity     │ │ Interval             ││
│ │ [100     ]   │ │ [30] [Minutes ▼]     ││
│ └──────────────┘ └──────────────────────┘│
└─────────────────────────────────────────┘
```

**Removed:** Delivery Preview box

### Template Dialog New Layout

```text
┌───────────────────────────────────┐
│ Create Speed Template              │
├───────────────────────────────────┤
│ Template Name                      │
│ [Ultra Fast Boost              ]   │
│                                    │
│ Quantity per Interval  │ Interval  │
│ [100              ]    │ [30][Min] │
│                                    │
│ Icon: [⚡][🚀][📈][🛡️]...           │
│ Color: [●][●][●][●][●]             │
│                                    │
│ Preview:                           │
│ ⚡ Ultra Fast Boost                 │
│    100/interval × 30 min           │
│                                    │
│ [Cancel]          [Create Template]│
└───────────────────────────────────┘
```

---

## Database Migration

Add new column and migrate data:

```sql
-- Add new column for quantity per interval
ALTER TABLE user_speed_templates 
ADD COLUMN quantity_per_interval integer DEFAULT 100;

-- Optionally keep runs for backward compatibility
-- or rename runs to be used differently
```

---

## User Experience

**Before:**
1. User enters 1000 quantity
2. User thinks "How many batches?" (confusing)
3. Enters 10 batches
4. Has to check preview to see 100 per batch

**After:**
1. User enters 1000 quantity  
2. User thinks "100 per interval sounds good"
3. Enters 100 quantity, 30 min interval
4. Done! System figures out 10 runs automatically

