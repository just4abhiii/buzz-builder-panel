

# Admin Withdrawals Feature Removal Plan

## Summary
Admin Withdrawals page aur related files hatane hain kyuki users wallet balance se paisa withdraw nahi kar sakte.

---

## What Will Be Removed

| File | Type | Reason |
|------|------|--------|
| `src/pages/AdminWithdrawals.tsx` | Delete | Admin page |
| `src/components/wallet/WithdrawDialog.tsx` | Delete | User withdrawal dialog |
| `src/hooks/useWalletWithdrawal.ts` | Delete | Related hooks |

---

## What Will Be Updated

| File | Change |
|------|--------|
| `src/App.tsx` | AdminWithdrawals import aur `/admin/withdrawals` route remove |
| `src/components/layout/DashboardSidebar.tsx` | Admin menu se "Withdrawals" link remove |
| `src/pages/Wallet.tsx` | WithdrawDialog import remove (unused) |

---

## Result

- Admin sidebar se "Withdrawals" option gayab ho jayega
- `/admin/withdrawals` URL ab 404 dega
- Codebase cleaner aur smaller ho jayega
- Users ke liye koi change nahi (wo pehle bhi withdraw nahi kar sakte the)

---

## Note

**Affiliate Payouts** alag system hai - wo safe hai aur untouched rahega. Affiliate users apne earnings ka payout request kar sakte hain (jo `/affiliates` page pe hai).

---

## Technical Details

```text
Files to Delete (3):
├── src/pages/AdminWithdrawals.tsx (364 lines)
├── src/components/wallet/WithdrawDialog.tsx (347 lines)  
└── src/hooks/useWalletWithdrawal.ts (165 lines)

Files to Update (3):
├── src/App.tsx (2 lines remove)
├── src/components/layout/DashboardSidebar.tsx (1 line remove)
└── src/pages/Wallet.tsx (1 import remove)
```

