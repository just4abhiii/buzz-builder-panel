

# Password Reset Email Fix - Plan

## Problem Identified

1. **Missing Function Registration**: The `send-password-reset-email` edge function is NOT registered in `supabase/config.toml`. This means the function may not be deployed correctly.

2. **API Key Mismatch**: The error logs show that the RESEND_API_KEY stored in the backend was likely created BEFORE the domain was verified. Resend API keys are scoped - older keys may not have access to the newly verified domain.

## Solution

### Step 1: Register Edge Function in Config
Add the `send-password-reset-email` function to `supabase/config.toml`:

```toml
[functions.send-password-reset-email]
verify_jwt = false
```

This ensures the function is properly deployed and recognized by Supabase.

### Step 2: Update RESEND_API_KEY
Request a NEW API key from Resend that was created AFTER domain verification and update the secret.

### Step 3: Test the Flow
After deploying, test the password reset flow again on `/forgot-password`.

## Technical Details

### Config File Update
The `supabase/config.toml` file currently has 13 functions registered but is missing `send-password-reset-email`. Adding it will ensure proper deployment.

### Why API Key Matters
Resend API keys created before domain verification only work for:
- Sending to your own email (the account email)
- Using `onboarding@resend.dev` as sender

Keys created AFTER domain verification can:
- Send to ANY recipient
- Use your verified domain as sender

## Files to Modify
1. `supabase/config.toml` - Add function registration

## Actions Required from User
1. Generate a NEW API key from https://resend.com/api-keys
2. Update the RESEND_API_KEY secret with the new key

