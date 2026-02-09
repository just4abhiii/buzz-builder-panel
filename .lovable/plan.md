

## Remove Cashfree Payment Gateway - Keep Only USDT

### What will happen
The entire Cashfree/UPI payment system will be removed from the app. Only the USDT (crypto) deposit method will remain on the Wallet page.

### Changes

**1. Delete these files (Cashfree-related):**
- `src/components/wallet/CashfreeDepositCard.tsx` - UPI deposit UI
- `src/components/wallet/PaymentMethodTabs.tsx` - UPI/USDT tab switcher (no longer needed)
- `src/hooks/useCashfreeDeposit.ts` - Cashfree deposit hook
- `supabase/functions/cashfree-create-order/index.ts` - Order creation edge function
- `supabase/functions/cashfree-webhook/index.ts` - Payment webhook edge function
- `supabase/functions/cashfree-verify-order/index.ts` - Order verification edge function

**2. Update `src/pages/Wallet.tsx`:**
- Remove imports for `CashfreeDepositCard`, `PaymentMethodTabs`
- Remove the `paymentMethod` state and tab switcher
- Show `InlineDepositCard` (USDT) directly without any tabs
- Remove the Cashfree-specific INR display logic (`isCashfreeDeposit`, `extractInrAmount`) from transaction display
- All transactions will show in USD ($) format

**3. Clean up `supabase/config.toml`:**
- Remove the 3 Cashfree function entries (`cashfree-create-order`, `cashfree-webhook`, `cashfree-verify-order`)

**4. Delete deployed edge functions:**
- Remove `cashfree-create-order`, `cashfree-webhook`, `cashfree-verify-order` from deployment

### Result
- Wallet page will show only the USDT BEP20 deposit card directly (clean, no tabs)
- All Cashfree code and edge functions fully removed
- Existing Cashfree transactions in the database will still display normally (just in USD format)

