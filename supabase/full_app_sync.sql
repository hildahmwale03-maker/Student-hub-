-- Student Hub full-app cloud sync migration
-- Run this once in Supabase SQL Editor to sync tasks, study progress, goals,
-- subjects, profile backup data and opportunities across devices.
create table if not exists public.student_app_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.student_app_data enable row level security;

drop policy if exists "Students manage their own app data" on public.student_app_data;
create policy "Students manage their own app data" on public.student_app_data
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create index if not exists student_app_data_updated_at_idx
  on public.student_app_data(updated_at desc);
