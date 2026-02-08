
# UPI QR Code Scan & Pay Integration

## Overview
Abhi Cashfree checkout popup open hota hai (modal) jo user ko redirect karta hai. User chahta hai ki **QR code directly app mein dikhe** jise kisi bhi UPI app (PhonePe, GPay, Paytm, BHIM) se scan karke pay kar sake - aur payment complete hote hi automatically balance update ho jaye.

---

## What You'll Get

| Feature | Description |
|---------|-------------|
| **Direct QR Code** | UPI QR code directly Wallet page pe render hoga |
| **Any UPI App Support** | PhonePe, GPay, Paytm, BHIM - koi bhi app se scan karke pay |
| **Expiry Timer** | 5-minute countdown timer with QR code |
| **Auto-detect Payment** | Realtime polling se payment detect hote hi balance update |
| **Mobile Friendly** | Large, scannable QR code optimized for mobile |

---

## User Flow (Naya)

```text
1. User enters amount (₹100, ₹500, etc.)
2. User enters phone number
3. Clicks "Generate QR Code"
      ↓
4. QR Code appears on screen with:
   - Amount displayed (₹100)
   - Expiry countdown (5:00 mins)
   - "Scan with any UPI app" instruction
      ↓
5. User scans with PhonePe/GPay/Paytm
      ↓
6. User completes payment in their UPI app
      ↓
7. App auto-detects payment (polling every 3 seconds)
      ↓
8. Success animation + Balance updated
```

---

## Technical Implementation

### Step 1: Update `useCashfreeDeposit.ts`
Add a new function to create order and return QR data:

```typescript
// New function
const createQrOrder = async (amount, phone) => {
  // Create order via edge function
  const result = await createOrder(amount, phone);
  if (!result) return null;
  
  return {
    paymentSessionId: result.paymentSessionId,
    orderId: result.orderId,
    environment: result.environment,
    amount: amount,
  };
};

// Poll for payment completion
const pollForPayment = async (orderId, onSuccess) => {
  for (let i = 0; i < 100; i++) { // Poll for ~5 mins
    await sleep(3000);
    const res = await verifyOrder(orderId);
    if (res?.success && res.data?.credited) {
      onSuccess();
      return;
    }
    if (["EXPIRED", "TERMINATED"].includes(res?.data?.status)) {
      return "expired";
    }
  }
};
```

### Step 2: Create `UpiQrCheckout.tsx` Component
New component that shows the QR code:

```text
+----------------------------------------------------------+
|  📱 SCAN & PAY                                            |
|                                                           |
|  Amount: ₹500                                             |
|                                                           |
|  +-----------------------+                                |
|  |                       |                                |
|  |    [UPI QR CODE]      |  ← Cashfree SDK upiQr component|
|  |                       |                                |
|  |    220px x 220px      |                                |
|  |                       |                                |
|  +-----------------------+                                |
|                                                           |
|  ⏱️ Expires in 4:32                                       |
|                                                           |
|  Scan with any UPI app:                                   |
|  [GPay] [PhonePe] [Paytm] [BHIM]                          |
|                                                           |
|  [ Cancel ]                                               |
+----------------------------------------------------------+
```

Key features:
- Uses Cashfree JS SDK's `upiQr` component to render QR
- Shows countdown timer (5 min expiry)
- Auto-polls every 3 seconds for payment status
- On success: Shows animation + updates wallet

### Step 3: Update `CashfreeDepositCard.tsx`
Add toggle between modes:

```text
Select Payment Mode:
  [ 🔳 Scan QR Code ]    [ 💳 Other Methods ]
```

- **Scan QR Code**: Shows UPI QR directly in app
- **Other Methods**: Opens Cashfree checkout popup (cards, netbanking)

### Step 4: Cashfree SDK Integration
Load the SDK and mount upiQr component:

```javascript
const cashfree = Cashfree({ mode: "sandbox" });

// Create upiQr component
const upiQr = cashfree.create("upiQr", {
  values: { size: "220px" }
});

// Mount to DOM
upiQr.mount("#qr-container");

// Listen for payment completion
upiQr.on("loaderror", (error) => {
  console.error("QR load error:", error);
});
```

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/hooks/useCashfreeDeposit.ts` | Add `createQrOrder`, polling for QR mode |
| `src/components/wallet/CashfreeDepositCard.tsx` | Add QR mode toggle, show UPI QR |

## New Files (if needed)

| File | Purpose |
|------|---------|
| `src/components/wallet/UpiQrView.tsx` | Dedicated QR display with timer and polling |

---

## Polling Strategy

```text
Order Created → Show QR → Start Polling
                             ↓
                    Every 3 seconds:
                    Call cashfree-verify-order
                             ↓
                    If credited=true:
                      → Show success
                      → Update wallet
                      → Stop polling
                             ↓
                    If status=EXPIRED:
                      → Show expired message
                      → Stop polling
                             ↓
                    After 5 minutes:
                      → Auto-stop polling
                      → Show timeout message
```

---

## UI States

| State | Display |
|-------|---------|
| **Initial** | Amount input + Phone input + "Generate QR" button |
| **Loading** | Creating order spinner |
| **QR Active** | QR Code + Timer + Polling indicator |
| **Success** | Green checkmark animation + "Payment Received!" |
| **Expired** | QR expired message + "Try Again" button |

---

## Benefits

1. **Simpler UX**: No popup/redirect - scan directly from app
2. **Faster**: User doesn't leave the page
3. **Any UPI App**: PhonePe, GPay, Paytm, BHIM all supported
4. **Auto-detection**: No need to click "I've paid" - auto-detects
5. **Mobile Optimized**: Large QR code easy to scan

---

## Summary

| Step | Action |
|------|--------|
| 1 | Add QR order creation + polling to `useCashfreeDeposit.ts` |
| 2 | Create `UpiQrView.tsx` component with Cashfree SDK integration |
| 3 | Update `CashfreeDepositCard.tsx` with QR mode toggle |
| 4 | Add countdown timer and auto-polling logic |
| 5 | Handle success/expired states with proper UI feedback |
| 6 | Test end-to-end with sandbox UPI |

Ready to implement? Approve karein!
