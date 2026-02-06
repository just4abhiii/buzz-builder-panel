

# Admin Affiliate Commission Settings - Implementation Plan

## Summary
Admin ko affiliate commission rate aur minimum payout customize karne ka option add karna hai. Jab admin change karega, sab jagah text aur calculations automatically update ho jayenge.

---

## Current Status

| Component | Status |
|-----------|--------|
| Database (`referral_settings` table) | Already exists with `commission_rate` and `minimum_payout` |
| Read settings from DB | Working - hooks already fetch and use dynamic values |
| Admin UI to edit settings | Missing - need to add |
| FAQ text with dynamic % | Hardcoded - need to make dynamic |

---

## Implementation

### 1. Add Settings Section to AdminAffiliates Page

Add a new card at the top of the Admin Affiliates page with:
- Current commission rate display with edit button
- Current minimum payout display with edit button
- Save button to update settings

```text
+----------------------------------------------+
| Affiliate Settings                    [Edit] |
|----------------------------------------------|
| Commission Rate:  10%                        |
| Minimum Payout:   $10.00                     |
+----------------------------------------------+
```

### 2. Create Settings Hook

Add new mutations to `useAdminAffiliates.ts`:
- `useReferralSettingsAdmin()` - fetch current settings
- `useUpdateReferralSettings()` - update commission_rate and minimum_payout

### 3. Update FAQ Component

Make `AffiliateFAQ.tsx` dynamic:
- Pass `commissionRate` and `minimumPayout` as props
- Update hardcoded text like "The minimum payout amount is $10.00" to use actual value

### 4. Update ImportantNotes Component (Optional)

Add dynamic minimum payout reference if needed.

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/hooks/useAdminAffiliates.ts` | Add `useReferralSettingsAdmin` and `useUpdateReferralSettings` hooks |
| `src/pages/AdminAffiliates.tsx` | Add settings card with edit functionality |
| `src/components/affiliates/AffiliateFAQ.tsx` | Accept props and make text dynamic |
| `src/pages/Affiliates.tsx` | Pass settings to AffiliateFAQ |

---

## UI Flow

```text
Admin opens /admin/affiliates
       |
       v
+---------------------------+
| Settings Card             |
| Commission: 10%    [Edit] |
| Min Payout: $10    [Edit] |
+---------------------------+
       |
   Admin clicks Edit
       |
       v
+---------------------------+
| Edit Settings Dialog      |
| Commission Rate: [____%]  |
| Min Payout:     [$_____ ] |
| [Cancel]      [Save]      |
+---------------------------+
       |
   Admin saves
       |
       v
- Database updated
- All queries invalidated
- User-facing pages show new %
- FAQ text updates automatically
```

---

## Result

- Admin can set any commission % (e.g., 5%, 15%, 20%)
- All user-facing text updates automatically:
  - ShareBanner: "Earn X% commission..."
  - AffiliateStats: "Commission Rate: X%"
  - FAQ: "minimum payout amount is $X.XX"
- Commission calculations use the new rate automatically
- No code changes needed for future rate changes

---

## Technical Notes

- Database trigger `calculate_referral_commission` already fetches rate from `referral_settings` table
- Frontend hooks already use dynamic values from database
- Only missing piece is admin UI to edit the settings

