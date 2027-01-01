-- Student Hub Supabase schema
-- Run this entire file in Supabase SQL Editor after creating your project.
-- Row Level Security ensures each signed-in student can access only their own rows.

create table if not exists public.student_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  school text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.student_budgets (
  user_id uuid primary key references auth.users(id) on delete cascade,
  weekly_limit numeric(12,2) not null default 200 check (weekly_limit >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.student_expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  amount numeric(12,2) not null check (amount > 0),
  category text not null default 'Other',
  expense_date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.student_opportunities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  provider text not null default '',
  deadline date,
  application_url text not null default '',
  notes text not null default '',
  application_status text not null default 'Interested'
    check (application_status in ('Interested','Preparing application','Applied','Awarded','Not proceeding')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.student_profiles enable row level security;
alter table public.student_budgets enable row level security;
alter table public.student_expenses enable row level security;
alter table public.student_opportunities enable row level security;

drop policy if exists "Students manage their own profile" on public.student_profiles;
create policy "Students manage their own profile" on public.student_profiles
  for all to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "Students manage their own budget" on public.student_budgets;
create policy "Students manage their own budget" on public.student_budgets
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Students manage their own expenses" on public.student_expenses;
create policy "Students manage their own expenses" on public.student_expenses
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Students manage their own opportunities" on public.student_opportunities;
create policy "Students manage their own opportunities" on public.student_opportunities
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists student_expenses_user_date_idx
  on public.student_expenses(user_id, expense_date desc);
create index if not exists student_opportunities_user_created_idx
  on public.student_opportunities(user_id, created_at desc);

-- Automatically create a profile row when a new student registers.
create or replace function public.create_student_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.student_profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', ''));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_student_profile on auth.users;
create trigger on_auth_user_created_student_profile
  after insert on auth.users
  for each row execute procedure public.create_student_profile();
-- Full-app cloud backup for tasks, study progress, goals, subjects and profile data.
-- Safe to run repeatedly; each student can access only their own row.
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

-- Table privileges are required in addition to RLS policies.
-- RLS still limits each authenticated student to their own rows.
grant usage on schema public to authenticated;
grant select, insert, update, delete on table
  public.student_profiles,
  public.student_budgets,
  public.student_expenses,
  public.student_opportunities,
  public.student_app_data
to authenticated;
