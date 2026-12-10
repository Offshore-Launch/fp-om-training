-- BCB Partners Academy, Dec 10 2026 update: a certificate is issued only after an admin approves it.
-- Before this, the database issued a certificate as soon as the trainee's own saved rows said "ready".
-- A trainee saves those rows from their own browser, so they could save them by hand and get a certificate.
-- Now the trainee's rows still have to be ready, and an admin also has to press "Approve certificate"
-- on the Team progress page. Only an admin can make or remove an approval.
-- Run once in Supabase: SQL Editor > New query > paste all of this > Run. Safe to run again.
-- No existing row is changed. Certificates already issued keep working.

-- 1. Approvals: one row per approved trainee. Made and removed only by the admin function below.
create table if not exists public.certificate_approvals (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  approved_by uuid not null,
  approved_at timestamptz not null default now()
);
alter table public.certificate_approvals enable row level security;

-- a trainee sees their own approval; admins see everyone's. Nobody can add, change or delete a row from the site.
drop policy if exists "cert approvals: own or admin" on public.certificate_approvals;
create policy "cert approvals: own or admin" on public.certificate_approvals
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
revoke all on public.certificate_approvals from anon, authenticated;
grant select on public.certificate_approvals to authenticated;

-- 2. Admins approve a trainee's certificate, or take the approval back (p_approve = false).
--    Taking it back does not touch a certificate that was already issued: revoke that on the Certificates page.
create or replace function public.admin_approve_certificate(p_user uuid, p_approve boolean default true)
returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  if p_user is null or not exists (select 1 from public.profiles where id = p_user) then raise exception 'No such trainee'; end if;
  if coalesce(p_approve, true) then
    insert into public.certificate_approvals (user_id, approved_by) values (p_user, auth.uid())
    on conflict (user_id) do nothing;
    return true;
  end if;
  delete from public.certificate_approvals where user_id = p_user;
  return false;
end $$;

revoke all on function public.admin_approve_certificate(uuid, boolean) from public, anon;
grant execute on function public.admin_approve_certificate(uuid, boolean) to authenticated;

-- 3. Issue a certificate. Same checks as before (54 lessons, practice result Ready), plus the admin's approval.
--    Dec 10: the only change is the "Waiting for your trainer" check.
create or replace function public.issue_my_certificate() returns public.certificates
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); c public.certificates; nles int; pr public.practice_results; nm text;
begin
  if me is null then raise exception 'Not signed in'; end if;
  select * into c from public.certificates where user_id = me;
  if found then return c; end if;
  select count(*) into nles from (
    select lesson_id from public.lesson_events
    where user_id = me and part in ('walk','check','practice')
      and lesson_id in ('f-1','f-2','f-3','f-4','f-5','f-6','f-7',
        'm1-1','m1-2','m1-3','m1-4','m1-5','m1-6','m1-7','m1-8','m1-9',
        'm2-1','m2-2','m2-3','m2-4','m2-5','m2-6',
        'm3-1','m3-2','m3-3','m3-4','m3-5','m3-6','m3-7','m3-8','m3-9','m3-10',
        'm4-1','m4-2','m4-3','m4-4','m4-5','m4-6','m4-7','m4-8',
        'm5-1','m5-2','m5-3','m5-4','m5-5','m5-6','m5-7','m5-8',
        'm7-1','m7-2','m7-3','m7-4','m7-5','m7-6')
    group by lesson_id having count(distinct part) = 3) x;
  if nles < 54 then raise exception 'Not ready: % of 54 lessons done', nles; end if;
  select * into pr from public.practice_results where user_id = me;
  if not found or pr.result <> 'Ready' or pr.done < 58 or pr.own < 50 or pr.serious > 0 then
    raise exception 'Not ready: practice result is not Ready yet'; end if;
  if not exists (select 1 from public.certificate_approvals where user_id = me) then
    raise exception 'Waiting for your trainer to approve the certificate'; end if;
  select coalesce(nullif(full_name,''), email) into nm from public.profiles where id = me;
  begin
    insert into public.certificates (cert_id, user_id, full_name)
    -- the random end means nobody can list certified names by counting through the numbers
    values ('BCB-FP-' || to_char(now() at time zone 'Etc/GMT+4', 'YYYY') || '-' || lpad(nextval('public.certificate_no')::text, 4, '0') || '-'
            || translate(upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8)), '01', 'XY'), me, coalesce(nm, 'Trainee'))
    returning * into c;
  exception when unique_violation then
    select * into c from public.certificates where user_id = me;   -- issued a moment ago in another tab
    return c;
  end;
  insert into public.certificate_log (cert_id, action, done_by) values (c.cert_id, 'issued', me);
  return c;
end $$;

revoke all on function public.issue_my_certificate() from public, anon;
grant execute on function public.issue_my_certificate() to authenticated;

-- Check it worked: should return true
select to_regclass('public.certificate_approvals') is not null
   and position('certificate_approvals' in pg_get_functiondef('public.issue_my_certificate()'::regprocedure)) > 0
   and position('1, 8)' in pg_get_functiondef('public.issue_my_certificate()'::regprocedure)) > 0 as updated;
