
# Plan: Fix Drip-Feed Settings Input & Min Order Display in Combo Cards

## Issues Identified

Based on the screenshot and code analysis:

### Issue 1: Drip settings inputs can't go to 0
- **Problem**: In `ComboServiceCard.tsx`, lines 294-298 and 307-309, the number inputs default to `minQty` or `1` when cleared, preventing values like `0`
- **Current behavior**: `onChange={(e) => { setDripQtyPerRun(parseInt(e.target.value) || minQty) }}` - empty value becomes minQty instead of 0
- **User wants**: Ability to set "Per Run" to 0 and "Every" to 0 for full control

### Issue 2: Min Order not clear enough
- **Problem**: Min badge exists but isn't prominent, user doesn't understand what happens when quantity is below minimum
- **User wants**: Clear visual indication that if quantity < min, order goes as direct (non-drip) to provider

### Issue 3: Missing auto-convert to direct order feedback
- **Problem**: The backend (`process-combo-order`) already handles "smart drip" logic - if qty <= minQty or drip_qty_per_run <= minQty → direct order
- **User wants**: UI should clearly show when order will be drip vs direct based on current settings

---

## Solution

### 1. Fix Input Behavior (Allow 0 Values)
Update the drip settings inputs to use controlled text input pattern (like quantity field does):

```tsx
// Per Run Input - allow empty/0 while typing
const [dripQtyPerRunInput, setDripQtyPerRunInput] = useState(String(defaultDripQtyPerRun));

<Input
  type="text"
  inputMode="numeric"
  value={dripQtyPerRunInput}
  onFocus={() => setIsEditingDrip(true)}
  onBlur={() => {
    setIsEditingDrip(false);
    const val = parseInt(dripQtyPerRunInput) || 0;
    setDripQtyPerRun(val);
    setDripQtyPerRunInput(String(val));
  }}
  onChange={(e) => {
    const raw = e.target.value;
    if (raw === "" || /^\d*$/.test(raw)) {
      setDripQtyPerRunInput(raw);
      setDripQtyPerRun(parseInt(raw) || 0);
      setSpeedPreset("custom");
    }
  }}
/>
```

Same pattern for "Every" (interval) input.

### 2. Enhanced Min Order Display with Warning
Add prominent warning when quantity < minimum:

```tsx
{/* Min Order Badge - Prominent */}
<Badge 
  variant="outline" 
  className={cn(
    "text-[10px] h-5 font-bold px-2",
    quantity > 0 && quantity < minQty 
      ? "border-amber-500 bg-amber-500/10 text-amber-600" 
      : "border-primary/30 bg-primary/5"
  )}
>
  Min: {minQty.toLocaleString()}
</Badge>

{/* Direct Order Warning */}
{quantity > 0 && quantity < minQty && (
  <Badge variant="outline" className="text-[10px] h-5 border-amber-500 bg-amber-500/10 text-amber-600">
    ⚡ Will send as Direct Order
  </Badge>
)}
```

### 3. Smart Drip Indicator in Card
Show whether order will be drip-feed or direct based on current settings:

```tsx
// Calculate if order will be drip or direct
const willBeDripFeed = quantity > minQty && dripQtyPerRun >= minQty;

{/* Delivery Mode Indicator */}
{!isDisabled && quantity > 0 && (
  <div className="flex items-center gap-2 pt-2 border-t border-border">
    <Badge 
      variant={willBeDripFeed ? "default" : "secondary"}
      className={cn(
        "text-[10px] h-5",
        willBeDripFeed ? "bg-primary/20 text-primary" : "bg-amber-500/20 text-amber-600"
      )}
    >
      {willBeDripFeed ? "🔄 Drip-Feed Order" : "⚡ Direct Order"}
    </Badge>
    <span className="text-xs text-muted-foreground">
      {willBeDripFeed 
        ? `${dripSettings.drip_runs} runs × ${dripSettings.drip_quantity_per_run}`
        : `Single batch of ${quantity}`
      }
    </span>
  </div>
)}
```

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/components/orders/ComboServiceCard.tsx` | Fix input handling, add drip/direct indicator, enhance min display |

---

## UI Mockup After Fix

```
┌─────────────────────────────────────────────────────┐
│ 📥 Saves ✓                                   $0.0001│
│                                          10 qty • 1 runs
├─────────────────────────────────────────────────────┤
│ ID: 9405 • [Min: 10]  [⚡ Will be Direct Order]     │ ← Clear warnings
├─────────────────────────────────────────────────────┤
│ Quantity: [10________]                              │
│ ⚠️ Min order is 10, drip requires > min             │ ← Helpful hint
├─────────────────────────────────────────────────────┤
│ Speed: [Fast] [Natural] [Safe] [Custom] [None]      │
├─────────────────────────────────────────────────────┤
│ Drip Settings                                       │
│ Per Run      Every       Unit                       │
│ [5______]    [1______]   [min ▼]                    │ ← Now allows 0/empty
├─────────────────────────────────────────────────────┤
│ [🔄 Drip-Feed] 1 runs × 10 = 10                     │ ← Or shows ⚡ Direct
│ OR                                                  │
│ [⚡ Direct Order] Single batch of 10                │
└─────────────────────────────────────────────────────┘
```

---

## Key Behavioral Changes

1. **"Per Run" input**: Can now be 0 or empty during editing, updates to actual 0 on blur
2. **"Every" input**: Can now be 0 or empty during editing, updates to actual 0 on blur  
3. **Min Order logic**: 
   - If `quantity < minQty` → Shows amber warning "Will send as Direct Order"
   - If `quantity >= minQty` but `drip_qty_per_run < minQty` → Direct order
   - Otherwise → Drip-feed order
4. **Visual clarity**: User always knows exactly what will happen before placing order

---

## Edge Cases

- Quantity = 0 → Service disabled (already handled)
- Quantity > 0 but < min → Direct order with min quantity enforced at backend
- Per Run = 0 → Treat as direct order (1 run of full quantity)
- Every = 0 → Invalid for drip, treated as direct order
