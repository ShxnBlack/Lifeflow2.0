-- LifeFlow database schema
-- Run this in your Supabase SQL editor

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- ─── profiles ────────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);
alter table public.profiles enable row level security;
drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
create policy "profiles_delete_own" on public.profiles for delete using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

-- ─── settings ────────────────────────────────────────────────────────────────
create table if not exists public.settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade unique,
  calories_target int default 2400,
  protein_target int default 160,
  sports_notes text default ''
);
alter table public.settings enable row level security;
drop policy if exists "settings_own" on public.settings;
create policy "settings_own" on public.settings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ─── modules ─────────────────────────────────────────────────────────────────
create table if not exists public.modules (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  color text not null default 'var(--lf-blue)',
  created_at timestamptz default now()
);
alter table public.modules enable row level security;
drop policy if exists "modules_own" on public.modules;
create policy "modules_own" on public.modules for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ─── events ──────────────────────────────────────────────────────────────────
create table if not exists public.events (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  date text not null,
  start_time text not null default '',
  end_time text not null default '',
  category text not null default 'custom',
  linked_task_id text,
  module_id text,
  priority text not null default 'medium',
  flagged boolean not null default false,
  notes text not null default '',
  recurrence text not null default 'none',
  recurrence_group_id text,
  created_at timestamptz default now()
);
alter table public.events enable row level security;
drop policy if exists "events_own" on public.events;
create policy "events_own" on public.events for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ─── tasks ───────────────────────────────────────────────────────────────────
create table if not exists public.tasks (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  due_date text not null,
  category text not null default 'university',
  priority text not null default 'medium',
  flagged boolean not null default false,
  completed boolean not null default false,
  module_id text,
  linked_event_id text,
  created_at timestamptz default now()
);
alter table public.tasks enable row level security;
drop policy if exists "tasks_own" on public.tasks;
create policy "tasks_own" on public.tasks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ─── lectures ────────────────────────────────────────────────────────────────
create table if not exists public.lectures (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  module_id text,
  topic text not null,
  date text not null,
  start_time text not null default '',
  end_time text not null default '',
  type text not null default 'Lecture',
  created_at timestamptz default now()
);
alter table public.lectures enable row level security;
drop policy if exists "lectures_own" on public.lectures;
create policy "lectures_own" on public.lectures for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ─── study_sessions ──────────────────────────────────────────────────────────
create table if not exists public.study_sessions (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  module_id text,
  date text not null,
  duration int not null default 0,
  type text not null default 'Reading',
  focus int not null default 8,
  notes text not null default '',
  created_at timestamptz default now()
);
alter table public.study_sessions enable row level security;
drop policy if exists "study_sessions_own" on public.study_sessions;
create policy "study_sessions_own" on public.study_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ─── workouts ────────────────────────────────────────────────────────────────
create table if not exists public.workouts (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  area text not null default 'gym',
  sport text not null,
  date text not null,
  duration int not null default 0,
  intensity text not null default 'Medium',
  notes text not null default '',
  created_at timestamptz default now()
);
alter table public.workouts enable row level security;
drop policy if exists "workouts_own" on public.workouts;
create policy "workouts_own" on public.workouts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ─── habits ──────────────────────────────────────────────────────────────────
create table if not exists public.habits (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  streak int not null default 0,
  completed_today boolean not null default false,
  created_at timestamptz default now()
);
alter table public.habits enable row level security;
drop policy if exists "habits_own" on public.habits;
create policy "habits_own" on public.habits for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ─── supplements ─────────────────────────────────────────────────────────────
create table if not exists public.supplements (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  timing text not null default 'morning',
  amount text not null default '',
  unit text not null default 'g',
  taken_today boolean not null default false,
  created_at timestamptz default now()
);
-- Add new columns if table already exists from a previous migration run
alter table public.supplements add column if not exists timing text not null default 'morning';
alter table public.supplements add column if not exists amount text not null default '';
alter table public.supplements add column if not exists unit text not null default 'g';
alter table public.supplements enable row level security;
drop policy if exists "supplements_own" on public.supplements;
create policy "supplements_own" on public.supplements for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ─── mood_entries ─────────────────────────────────────────────────────────────
create table if not exists public.mood_entries (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  date text not null,
  mood int not null default 5,
  mood_note text not null default '',
  sleep_hours numeric(4,1) not null default 0,
  sleep_label text not null default '',
  created_at timestamptz default now(),
  unique(user_id, date)
);
alter table public.mood_entries enable row level security;
drop policy if exists "mood_entries_own" on public.mood_entries;
create policy "mood_entries_own" on public.mood_entries for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ─── meals ───────────────────────────────────────────────────────────────────
create table if not exists public.meals (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  slot text not null default 'Lunch',
  calories int not null default 0,
  protein int not null default 0,
  date text not null,
  created_at timestamptz default now()
);
alter table public.meals enable row level security;
drop policy if exists "meals_own" on public.meals;
create policy "meals_own" on public.meals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ─── shopping ────────────────────────────────────────────────────────────────
create table if not exists public.shopping (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  done boolean not null default false,
  created_at timestamptz default now()
);
alter table public.shopping enable row level security;
drop policy if exists "shopping_own" on public.shopping;
create policy "shopping_own" on public.shopping for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ─── emails ──────────────────────────────────────────────────────────────────
create table if not exists public.emails (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  from_address text not null default '',
  subject text not null default '',
  preview text not null default '',
  priority text not null default 'medium',
  done boolean not null default false,
  due_date text not null,
  notes text not null default '',
  created_at text not null
);
alter table public.emails enable row level security;
drop policy if exists "emails_own" on public.emails;
create policy "emails_own" on public.emails for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
