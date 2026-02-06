

# Edge Function CORS Fix - `fetch-provider-services`

## Problem Identified

Error: **"Failed to fetch services: Failed to send a request to the Edge Function"**

Root cause: **CORS headers incomplete** - The edge function's `Access-Control-Allow-Headers` is missing critical headers that the Supabase client sends.

---

## Current (Broken) Headers

```javascript
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
```

**Missing headers that Supabase JS client sends:**
- `x-supabase-client-platform`
- `x-supabase-client-platform-version`
- `x-supabase-client-runtime`
- `x-supabase-client-runtime-version`

---

## Fix Required

Update CORS headers in `supabase/functions/fetch-provider-services/index.ts`:

```javascript
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};
```

---

## Why This Happened

1. Browser sends **preflight OPTIONS request** to check CORS
2. Edge function returns `Access-Control-Allow-Headers` list
3. Browser sees client is sending headers **not in the allowed list**
4. Browser **blocks the actual POST request** before it reaches server
5. No server logs because request never arrived

---

## Files to Modify

| File | Change |
|------|--------|
| `supabase/functions/fetch-provider-services/index.ts` | Add missing CORS headers |

---

## Result

After fix:
- "Import New" services tab will work
- Combo bundle editing will load provider services
- Admin can search and add services from provider

