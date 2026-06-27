# RLS Regression Tests

Automated checks that confirm row-level security blocks cross-user access on
sensitive tables (`transactions`, `notifications`, `ticket_attachments`).

The test seeds rows for User A using `service_role`, then switches to the
`authenticated` role with a forged `request.jwt.claims` payload for User B
(the same path PostgREST uses at runtime) and verifies that:

- SELECT on another user's row returns 0 rows
- INSERT that spoofs another user's `user_id` is rejected
- INSERT into `transactions` is rejected entirely (no self-insert policy)
- UPDATE / DELETE on another user's row affects 0 rows
- The owning user still sees their own rows

The whole script runs inside a transaction and `ROLLBACK`s at the end, so it
leaves no fixtures behind.

## Run

```bash
# either set PG* env vars, or export SUPABASE_DB_URL
./scripts/test-rls.sh
```

A passing run prints `✅ RLS regression tests passed`. Any failure aborts the
script with a clear `FAIL:` message naming the policy that regressed.

Run this script after any migration that touches RLS on the covered tables.
