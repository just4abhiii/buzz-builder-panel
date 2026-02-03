
# Automatic USDT BEP20 Deposit Verification System

## Overview
BSCScan API key generate ho gyi hai! Ab hum ek automatic verification system banayenge jo:
- User ka Transaction Hash verify karega BSCScan se
- Check karega ki payment sahi address pe aaya hai ya nahi
- Amount automatically detect karega
- Fraud protection - duplicate txhash use nahi ho payega

## System Flow

```text
┌─────────────────────────────────────────────────────────────────┐
│                     USER DEPOSIT FLOW                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. User USDT bhejta hai wallet address pe                      │
│                    ↓                                            │
│  2. User Transaction Hash submit karta hai                      │
│                    ↓                                            │
│  3. Edge Function BSCScan API call karta hai                    │
│                    ↓                                            │
│  4. Verification Checks:                                        │
│     ✓ Transaction exists?                                       │
│     ✓ Status confirmed?                                         │
│     ✓ Recipient address match?                                  │
│     ✓ USDT token transfer hai?                                  │
│     ✓ Duplicate txhash nahi hai?                                │
│                    ↓                                            │
│  5. SUCCESS → Balance auto-credit                               │
│     FAIL → Error message show                                   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Implementation Steps

### Step 1: BSCScan API Key Secret Add Karna
- `BSCSCAN_API_KEY` secret add hoga project mein
- Ye edge function mein use hoga

### Step 2: New Edge Function - `verify-usdt-deposit`
Create a new edge function that will:
- BSCScan API se transaction details fetch karna
- USDT BEP20 token transfer validate karna (Contract: `0x55d398326f99059fF775485246999027B3197955`)
- Recipient address verify karna (`0xA07b34C582F31e70110C59faD70C0395a5BD339f`)
- Transaction status check karna
- Duplicate transaction hash check karna

### Step 3: Frontend Update - `BinanceDepositDialog.tsx`
- USDT tab ke liye edge function call karna
- Amount field hatana (auto-detect from blockchain)
- Better loading states aur error messages
- Success/failure feedback improve karna

## Technical Details

### BSCScan API Endpoints
- Token Transfer Verification: `https://api.bscscan.com/api?module=account&action=tokentx`
- Parameters: address, contractaddress (USDT), startblock, endblock, apikey

### Validation Logic
```text
1. Fetch token transfers for our wallet address
2. Find transaction with matching txhash
3. Verify:
   - tokenSymbol = "USDT"
   - to = our wallet address (lowercase match)
   - confirmations > 0
   - txhash not already used in transactions table
4. Calculate amount from value (divide by 10^18)
5. Credit user wallet
```

### Error Handling
- Invalid txhash format → "Invalid transaction hash"
- Transaction not found → "Transaction not found on blockchain"
- Wrong recipient → "This transaction was not sent to our wallet"
- Already used → "This transaction has already been claimed"
- Not USDT → "Only USDT deposits are accepted"
- Not confirmed → "Please wait for transaction confirmation"

## Files to Create/Modify

| File | Action | Description |
|------|--------|-------------|
| `supabase/functions/verify-usdt-deposit/index.ts` | Create | BSCScan verification logic |
| `src/components/wallet/BinanceDepositDialog.tsx` | Modify | Call edge function for USDT verification |
| `supabase/config.toml` | Update | Add new function config |

## Security Features
- Duplicate protection - same txhash cannot be used twice
- Address validation - only accepts transfers to our specific wallet
- Token validation - only USDT token accepted
- Confirmation check - transaction must be confirmed

## User Experience
- User sirf Transaction Hash paste karega
- Amount automatically blockchain se detect hoga
- Real-time verification with loading spinner
- Clear success/error messages
