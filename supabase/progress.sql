-- Run this in the Supabase SQL editor for a new environment.
-- Each signed-in adult can read and change only their own family's progress row.

create table if not exists public.progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  student_name text not null default 'Champion',
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;

revoke all on table public.progress from anon;
grant select, insert, update, delete on table public.progress to authenticated;

drop policy if exists "Families can read their own progress" on public.progress;
create policy "Families can read their own progress"
  on public.progress
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Families can create their own progress" on public.progress;
create policy "Families can create their own progress"
  on public.progress
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Families can update their own progress" on public.progress;
create policy "Families can update their own progress"
  on public.progress
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Families can delete their own progress" on public.progress;
create policy "Families can delete their own progress"
  on public.progress
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
