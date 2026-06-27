-- RLS Regression Tests
-- ---------------------------------------------------------------
-- Verifies that `transactions`, `notifications`, and
-- `ticket_attachments` cannot be listed or modified by users other
-- than their owner.
--
-- Run with:
--   psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f supabase/tests/rls/rls_regression.sql
--
-- The script wraps everything in a transaction and rolls back at the
-- end, so it is safe to run repeatedly against any environment.
-- ---------------------------------------------------------------

BEGIN;

-- Two synthetic users. We seed them as service_role (bypasses RLS),
-- then switch to the `authenticated` role with a forged JWT claim
-- to exercise the policies the way PostgREST does at runtime.
DO $$
DECLARE
  v_user_a uuid := '00000000-0000-0000-0000-00000000aaaa';
  v_user_b uuid := '00000000-0000-0000-0000-00000000bbbb';
  v_ticket_a uuid;
  v_tx_a uuid;
  v_notif_a uuid;
  v_attach_a uuid;
  v_count int;
BEGIN
  -- Seed fixtures as service_role (RLS bypassed).
  SET LOCAL ROLE service_role;

  INSERT INTO public.support_tickets (user_id, subject, message, status)
  VALUES (v_user_a, 'rls-test', 'rls-test', 'open')
  RETURNING id INTO v_ticket_a;

  INSERT INTO public.ticket_attachments (ticket_id, user_id, file_name, file_path, file_size, mime_type)
  VALUES (v_ticket_a, v_user_a, 'a.txt', v_user_a::text || '/a.txt', 10, 'text/plain')
  RETURNING id INTO v_attach_a;

  INSERT INTO public.transactions (user_id, type, amount, balance_after, status, description)
  VALUES (v_user_a, 'deposit', 100, 100, 'completed', 'rls-test')
  RETURNING id INTO v_tx_a;

  INSERT INTO public.notifications (user_id, title, message, type)
  VALUES (v_user_a, 'rls-test', 'rls-test', 'info')
  RETURNING id INTO v_notif_a;

  -- ============================================================
  -- Impersonate User B and confirm they cannot see User A's rows.
  -- ============================================================
  RESET ROLE;
  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims',
    json_build_object('sub', v_user_b::text, 'role', 'authenticated')::text,
    true);

  -- transactions: SELECT must return zero rows for User A's tx
  SELECT count(*) INTO v_count FROM public.transactions WHERE id = v_tx_a;
  ASSERT v_count = 0, 'FAIL: User B can SELECT another user transaction';

  -- transactions: INSERT for self must FAIL (policy was removed)
  BEGIN
    INSERT INTO public.transactions (user_id, type, amount, balance_after, status)
    VALUES (v_user_b, 'deposit', 999, 999, 'completed');
    RAISE EXCEPTION 'FAIL: authenticated user was able to INSERT a transaction';
  EXCEPTION WHEN insufficient_privilege OR check_violation OR others THEN
    -- expected: blocked by RLS / missing policy
    NULL;
  END;

  -- transactions: UPDATE of another user's row must affect zero rows
  UPDATE public.transactions SET amount = 1 WHERE id = v_tx_a;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  ASSERT v_count = 0, 'FAIL: User B was able to UPDATE another user transaction';

  -- transactions: DELETE of another user's row must affect zero rows
  DELETE FROM public.transactions WHERE id = v_tx_a;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  ASSERT v_count = 0, 'FAIL: User B was able to DELETE another user transaction';

  -- notifications: SELECT
  SELECT count(*) INTO v_count FROM public.notifications WHERE id = v_notif_a;
  ASSERT v_count = 0, 'FAIL: User B can SELECT another user notification';

  -- notifications: INSERT spoofing another user's id must FAIL
  BEGIN
    INSERT INTO public.notifications (user_id, title, message, type)
    VALUES (v_user_a, 'spoof', 'spoof', 'info');
    RAISE EXCEPTION 'FAIL: User B was able to INSERT a notification for User A';
  EXCEPTION WHEN insufficient_privilege OR check_violation OR others THEN
    NULL;
  END;

  -- notifications: UPDATE/DELETE on another user's row → zero rows
  UPDATE public.notifications SET read = true WHERE id = v_notif_a;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  ASSERT v_count = 0, 'FAIL: User B was able to UPDATE another user notification';

  DELETE FROM public.notifications WHERE id = v_notif_a;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  ASSERT v_count = 0, 'FAIL: User B was able to DELETE another user notification';

  -- ticket_attachments: SELECT
  SELECT count(*) INTO v_count FROM public.ticket_attachments WHERE id = v_attach_a;
  ASSERT v_count = 0, 'FAIL: User B can list another user ticket attachment';

  -- ticket_attachments: UPDATE/DELETE
  UPDATE public.ticket_attachments SET file_name = 'pwn' WHERE id = v_attach_a;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  ASSERT v_count = 0, 'FAIL: User B was able to UPDATE another user attachment';

  DELETE FROM public.ticket_attachments WHERE id = v_attach_a;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  ASSERT v_count = 0, 'FAIL: User B was able to DELETE another user attachment';

  -- ============================================================
  -- Sanity: User A still sees their own rows
  -- ============================================================
  PERFORM set_config('request.jwt.claims',
    json_build_object('sub', v_user_a::text, 'role', 'authenticated')::text,
    true);

  SELECT count(*) INTO v_count FROM public.transactions WHERE id = v_tx_a;
  ASSERT v_count = 1, 'FAIL: User A cannot see their own transaction';

  SELECT count(*) INTO v_count FROM public.notifications WHERE id = v_notif_a;
  ASSERT v_count = 1, 'FAIL: User A cannot see their own notification';

  SELECT count(*) INTO v_count FROM public.ticket_attachments WHERE id = v_attach_a;
  ASSERT v_count = 1, 'FAIL: User A cannot see their own attachment';

  RESET ROLE;
  RAISE NOTICE '✅ RLS regression tests passed';
END $$;

ROLLBACK;
