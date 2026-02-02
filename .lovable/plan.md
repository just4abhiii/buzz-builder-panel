
# Affiliate/Referral System Implementation Plan

## Overview
Building a complete Affiliate Program for Digital Fame, inspired by the myfame.in reference. Users will be able to earn lifetime commissions by referring new customers.

---

## Features to Build

### 1. Share and Earn Banner
- Gradient header section with "Share and Earn" title
- Unique referral link per user (e.g., `https://digitalxfame.lovable.app/ref/abc123`)
- "Copy your link" button with copy-to-clipboard functionality
- "10% Lifetime Commission" badge prominently displayed

### 2. Affiliate Stats Grid
Six stat cards showing:
- **Commission Rate**: 10%
- **Minimum Payout**: $10.00 (configurable)
- **Visits**: Click count on referral link
- **Registrations**: Users who signed up via referral
- **Referrals**: Active referrals who made orders
- **Conversion Rate**: Registrations / Visits %
- **Total Earnings**: Lifetime commission earned
- **Available Earnings**: Balance ready for withdrawal

### 3. Payout History Table
- List of all payout requests with status
- Columns: Date, Amount, Status, Method
- Empty state message when no payouts yet

### 4. Frequently Asked Questions (FAQ)
Accordion-style FAQ section with:
- "How do I earn commissions?"
- "When will I receive payments?"
- "What is the minimum payout?"
- "How are commissions calculated?"

### 5. Important Notes Section
Info box with payment processing details:
- All payments processed in USD
- 3-5 business days for processing
- Fraudulent activity warning

---

## Database Schema

### New Tables Required

**referral_codes**
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| user_id | uuid | Owner of the code |
| code | varchar(20) | Unique referral code |
| visits | integer | Click count |
| created_at | timestamp | Creation date |

**referrals**
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| referrer_id | uuid | User who referred |
| referred_user_id | uuid | New user who signed up |
| status | varchar | pending/active/inactive |
| created_at | timestamp | Signup date |

**referral_earnings**
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| referrer_id | uuid | User earning commission |
| referred_user_id | uuid | User who made order |
| order_id | uuid | Related order |
| amount | decimal | Commission amount |
| status | varchar | pending/paid |
| created_at | timestamp | Earning date |

**referral_payouts**
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| user_id | uuid | User requesting payout |
| amount | decimal | Payout amount |
| status | varchar | pending/processing/completed/failed |
| payment_method | varchar | UPI/Bank/Crypto |
| payment_details | jsonb | Method-specific details |
| processed_at | timestamp | When processed |
| created_at | timestamp | Request date |

**referral_settings** (Admin-configurable)
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| commission_rate | decimal | Default 10% |
| minimum_payout | decimal | Default $10 |
| is_active | boolean | Enable/disable program |

---

## Code Changes

### 1. New Files to Create

```
src/pages/Affiliates.tsx          - Main affiliate dashboard page
src/hooks/useAffiliates.ts        - Data hooks for affiliate system
src/components/affiliates/
  ├── ShareBanner.tsx             - Referral link + copy button
  ├── AffiliateStats.tsx          - Stats grid cards
  ├── PayoutHistory.tsx           - Payout table
  ├── AffiliateFAQ.tsx            - FAQ accordion
  └── ImportantNotes.tsx          - Info notes section
```

### 2. Files to Modify

**src/App.tsx**
- Add route: `/dashboard/affiliates` -> `<Affiliates />`

**src/components/layout/DashboardSidebar.tsx**
- Add "Affiliates" link with Gift icon between Wallet and Account section

**src/pages/Register.tsx**
- Capture `ref` query parameter from URL
- Store referrer code in localStorage during signup
- Link new user to referrer after successful registration

**src/contexts/AuthContext.tsx** (or new hook)
- After successful signup, create referral relationship if ref code exists

---

## UI Design (Matching Reference)

### Color Scheme
- Header gradient: Electric Blue (#0d6efd) to Deep Navy (#0a1628)
- Stats cards: Dark blue background with subtle borders
- "Lifetime Commission" badge: Cyan accent with glow

### Layout Structure
```
┌──────────────────────────────────────────────────────────┐
│  Share and Earn                           10% Lifetime   │
│  ┌────────────────────────────────┐      Commission      │
│  │ https://digitalxfame.../ref/xx │ [ Copy your link 📋 ]│
│  └────────────────────────────────┘                      │
└──────────────────────────────────────────────────────────┘

┌─────────────┬─────────────┬─────────────┬─────────────┬─────────────┐
│ Commission  │  Minimum    │   Visits    │Registrations│  Referrals  │
│    Rate     │   Payout    │             │             │             │
│    10%      │   $10.00    │      0      │      0      │      0      │
└─────────────┴─────────────┴─────────────┴─────────────┴─────────────┘

┌─────────────┬─────────────┬─────────────┐
│ Conversion  │   Total     │  Available  │
│    Rate     │  Earnings   │  Earnings   │
│   0.00%     │    $0.00    │    $0.00    │
└─────────────┴─────────────┴─────────────┘

┌──────────────────────────────────────────────────────────┐
│  Payout History                                          │
│  ┌──────────────────────────────────────────────────────┐│
│  │ No payout details available yet. Your payout        ││
│  │ history will appear here once you start earning.    ││
│  └──────────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│  Frequently Asked Questions                              │
│  ├─ How do I earn commissions?                      ▼   │
│  ├─ When will I receive payments?                   ▼   │
│  └─ What is the minimum payout?                     ▼   │
└──────────────────────────────────────────────────────────┘

│  Important Notes                                         │
│  • All payments are processed in USD                     │
│  • Allow 3-5 business days for payment processing        │
│  • Fraudulent activity will result in account suspension │
└──────────────────────────────────────────────────────────┘
```

---

## Technical Implementation Details

### Referral Link Flow
1. User copies their unique link: `https://digitalxfame.lovable.app/ref/{code}`
2. New visitor clicks link -> redirected to `/register?ref={code}`
3. Visit count incremented in `referral_codes` table
4. On successful signup, referral relationship created
5. When referred user places order, commission calculated and stored

### Commission Calculation
- 10% of order value (before any discounts)
- Applied only on first order OR all orders (configurable)
- Commission credited after order completion

### RLS Policies
- Users can only view their own referral data
- Earnings visible only to the referrer
- Payout requests limited to own account

---

## Implementation Steps

1. **Database Setup**
   - Create all 4 new tables with proper RLS policies
   - Add trigger to auto-generate referral code on user signup
   - Add trigger to track commission on order completion

2. **Backend Hooks**
   - `useAffiliateStats()` - Fetch all affiliate statistics
   - `useReferralCode()` - Get/generate user's referral code
   - `usePayoutHistory()` - Fetch payout records
   - `useRequestPayout()` - Submit payout request

3. **UI Components**
   - Build each component following the dark blue premium design
   - Ensure mobile responsiveness
   - Add copy-to-clipboard with toast feedback

4. **Registration Integration**
   - Capture ref parameter on registration page
   - Create referral relationship after signup

5. **Sidebar Navigation**
   - Add Affiliates link with Gift icon
   - Position between Wallet and Account sections
