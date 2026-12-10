-- BCB Partners Academy, Dec 10 2026 update: close two internal database functions to people who are not signed in.
-- Supabase warns that handle_new_user() and is_admin() can be run by anyone, signed in or not. No harm was found,
-- but nobody outside needs them, so this takes that right away.
-- The public certificate check, verify_certificate(), stays open on purpose: the verify page needs it.
-- Run once in Supabase: SQL Editor > New query > paste all of this > Run. Safe to run again. No data is changed.

-- 1. handle_new_user(): the database runs it by itself when a login is created. Nobody calls it directly.
revoke all on function public.handle_new_user() from public, anon, authenticated;
-- Supabase's own sign-in service is the one that creates logins: make sure it keeps the right.
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'supabase_auth_admin') then
    grant execute on function public.handle_new_user() to supabase_auth_admin;
  end if;
end $$;

-- 2. is_admin(): the row rules call it for signed-in people. A visitor who is not signed in has no rows to read.
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Check it worked: should return true
select not has_function_privilege('anon', 'public.handle_new_user()', 'execute')
   and not has_function_privilege('anon', 'public.is_admin()', 'execute')
   and has_function_privilege('authenticated', 'public.is_admin()', 'execute')
   and has_function_privilege('anon', 'public.verify_certificate(text)', 'execute') as updated;
