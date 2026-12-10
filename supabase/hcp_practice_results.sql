-- BCB Partners Academy: the Housecall Pro practice results table (hcp_practice_results).
-- This table has been on the live database since the Housecall Pro training went live (Nov 19 2026),
-- but its script was never saved here. Written down on Dec 10 2026 from the live database, which it matches:
-- same columns, checks, row rules and rights as practice_results (the FieldPulse table in academy_2026_11_09.sql).
-- You do not need to run this: it is already there. It is kept so the database can be rebuilt from this folder.
-- Safe to run again. No data is changed.

-- Practice tasks for Housecall Pro: one row per trainee, saved every time a task is ticked
create table if not exists public.hcp_practice_results (
  user_id    uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb check (pg_column_size(data) < 200000),
  done       int  not null default 0 check (done between 0 and 1000),
  own        int  not null default 0 check (own between 0 and 1000),
  serious    int  not null default 0 check (serious between 0 and 1000),
  slips      int  not null default 0 check (slips between 0 and 1000),
  result     text not null default 'Not ready yet' check (result in ('Not ready yet','Ready with coaching','Ready')),
  updated_at timestamptz not null default now()
);

-- updated_at is always set by the database (touch_updated_at() is in academy_2026_11_09.sql)
drop trigger if exists hcp_practice_results_touch on public.hcp_practice_results;
create trigger hcp_practice_results_touch before insert or update on public.hcp_practice_results for each row execute function public.touch_updated_at();

-- Rules: a trainee saves and sees only their own row. Admins see everyone. Nobody can delete from the site.
alter table public.hcp_practice_results enable row level security;

drop policy if exists "hcp practice: own or admin" on public.hcp_practice_results;
create policy "hcp practice: own or admin" on public.hcp_practice_results for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists "hcp practice: insert own" on public.hcp_practice_results;
create policy "hcp practice: insert own" on public.hcp_practice_results for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "hcp practice: update own" on public.hcp_practice_results;
create policy "hcp practice: update own" on public.hcp_practice_results for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

revoke all on public.hcp_practice_results from anon, authenticated;
grant select on public.hcp_practice_results to authenticated;
-- the site may only fill these columns; user_id and updated_at are always set by the database
grant insert (data, done, own, serious, slips, result) on public.hcp_practice_results to authenticated;
grant update (data, done, own, serious, slips, result) on public.hcp_practice_results to authenticated;

-- Check it worked: should return true
select to_regclass('public.hcp_practice_results') is not null as updated;
