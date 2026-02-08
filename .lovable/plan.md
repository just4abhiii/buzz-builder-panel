
# Mobile pe Cashfree QR Code Fix

## Problem Samjho

PC aur mobile pe Cashfree checkout ka behavior alag hai:

| Device | Current Behavior | Issue |
|--------|-----------------|-------|
| **PC/Desktop** | 2-column layout - QR code visible on right side | ✅ Working fine |
| **Mobile** | Single column, QR code hidden or needs scroll | ❌ QR not visible immediately |

Cashfree ka hosted checkout page responsive hai - mobile pe woh **UPI app selection** (GPay, PhonePe buttons) ko priority deta hai aur QR code ko hide/scroll behind rakhta hai kyunki mobile users typically app se directly pay karte hain.

---

## Solution Approach

Do options hain is problem ko solve karne ke liye:

### Option A: Show In-App QR Code for Mobile (Recommended)

Mobile users ke liye apna custom QR code UI banao jo app ke andar hi dikhega (Cashfree page pe redirect kiye bina).

**Technical Changes:**

1. **useCashfreeDeposit.ts** - Mobile detection add karo
2. **CashfreeDepositCard.tsx** - Mobile pe in-app QR display karo

```
┌────────────────────────────────────────────────────────┐
│                    User Flow                            │
├────────────────────────────────────────────────────────┤
│                                                        │
│  DESKTOP USER                   MOBILE USER            │
│       │                              │                 │
│       ▼                              ▼                 │
│  Click "Pay with UPI"         Click "Pay with UPI"    │
│       │                              │                 │
│       ▼                              ▼                 │
│  Redirect to Cashfree         Show QR in-app          │
│  (2-col layout, QR visible)   + UPI App buttons       │
│       │                              │                 │
│       ▼                              ▼                 │
│  User scans QR from phone     User scans OR opens app │
│       │                              │                 │
│       └──────────────┬───────────────┘                 │
│                      ▼                                 │
│              Payment Complete                          │
│                      │                                 │
│                      ▼                                 │
│              Wallet Credited                           │
│                                                        │
└────────────────────────────────────────────────────────┘
```

### Option B: Force Cashfree Popup Mode

Mobile pe `_modal` redirect target use karo instead of `_self` - yeh popup me checkout open karega jahan QR better visible ho sakta hai.

**Recommendation:** Option A best hai kyunki:
- User apni app mein rehta hai (better UX)
- QR code guaranteed visible
- UPI deep links bhi add kar sakte hain (GPay/PhonePe button tap karke direct app open)

---

## Implementation Details

### Step 1: Add Mobile Detection to Hook
```typescript
// useCashfreeDeposit.ts mein
import { useIsMobile } from "@/hooks/use-mobile";

// Inside hook:
const isMobile = useIsMobile();

// Order creation mein:
if (!isMobile) {
  // Desktop: redirect to Cashfree hosted page
  await startCashfreeCheckout({...});
} else {
  // Mobile: show in-app QR (no redirect)
  // QR already available in order.qrCode
}
```

### Step 2: Update CashfreeDepositCard for Mobile QR Display
```typescript
// Mobile pe pending state mein in-app QR dikhao:
{isMobile && order?.qrCode && (
  <div className="flex flex-col items-center">
    <img 
      src={order.qrCode} 
      alt="UPI QR Code"
      className="w-48 h-48 rounded-lg border"
    />
    <p>Scan with any UPI app</p>
  </div>
)}

// Plus UPI deep link buttons for GPay/PhonePe
```

### Step 3: Add UPI Deep Links (Bonus)
Mobile pe direct UPI app buttons add karo:
- GPay: `gpay://upi/...`
- PhonePe: `phonepe://upi/...`
- Paytm: `paytm://upi/...`

---

## Files to Modify

| File | Change |
|------|--------|
| `src/hooks/useCashfreeDeposit.ts` | Add mobile detection, skip auto-redirect on mobile |
| `src/components/wallet/CashfreeDepositCard.tsx` | Add in-app QR display for mobile with scan instructions + UPI app buttons |

---

## Expected Result

**Mobile pe:**
- ₹100 amount enter karo
- "Pay with UPI" click karo
- App ke andar hi QR code dikhega (like your PC screenshot shows)
- User doosre phone se scan kar sakta hai
- Ya installed UPI apps ke buttons tap karke direct pay kar sakta hai

**Desktop pe:**
- Same flow as before - Cashfree hosted page redirect
