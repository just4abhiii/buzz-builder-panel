#!/usr/bin/env bash
# Run RLS regression tests against the configured Postgres database.
# Requires PG* env vars (PGHOST/PGUSER/PGPASSWORD/PGDATABASE/PGPORT)
# or SUPABASE_DB_URL to be set.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SQL_FILE="$SCRIPT_DIR/../supabase/tests/rls/rls_regression.sql"

if [[ -n "${SUPABASE_DB_URL:-}" ]]; then
  psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f "$SQL_FILE"
else
  psql -v ON_ERROR_STOP=1 -f "$SQL_FILE"
fi
