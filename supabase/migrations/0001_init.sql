-- AI Viva — initial schema.
-- Run this in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run it more than once. It creates the `sessions` table and locks it down with Row Level Security so
-- each signed-in student can only read and write their own rows.

create table if not exists public.sessions (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  created_at    timestamptz not null default now(),
  source        jsonb not null default '{}'::jsonb,   -- { kind, name }
  settings      jsonb not null default '{}'::jsonb,   -- mode, langs, persona...
  plan          jsonb,                                -- concepts + questions
  turns         jsonb not null default '[]'::jsonb,   -- exam turns
  report        jsonb,                                -- final report
  overall_score int
);

-- Signed-in users may reach the table through the API (RLS below filters rows).
-- No policy exists for visitors without an account, so they get no rows.
grant select, insert, update, delete on public.sessions to authenticated;

-- Each user only ever touches their own sessions.
alter table public.sessions enable row level security;

drop policy if exists "sessions_select_own" on public.sessions;
create policy "sessions_select_own"
  on public.sessions for select
  using (auth.uid() = user_id);

drop policy if exists "sessions_insert_own" on public.sessions;
create policy "sessions_insert_own"
  on public.sessions for insert
  with check (auth.uid() = user_id);

drop policy if exists "sessions_update_own" on public.sessions;
create policy "sessions_update_own"
  on public.sessions for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "sessions_delete_own" on public.sessions;
create policy "sessions_delete_own"
  on public.sessions for delete
  using (auth.uid() = user_id);

-- Fast "my latest sessions" lookups.
create index if not exists sessions_user_created_idx
  on public.sessions (user_id, created_at desc);
