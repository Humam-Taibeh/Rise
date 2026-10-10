-- Rise: initial schema
--
-- Creates the three tables the app uses, enables Row Level Security with
-- owner-only policies, and provisions per-user rows on sign-up.
-- Every statement is idempotent so this file is safe to re-run.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.tasks (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  title       text not null,
  emoji       text,
  status      text not null default 'processing',
  timeslot    text not null default 'all',
  priority    text not null default 'medium',
  category    text not null default 'other',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists tasks_user_id_idx on public.tasks (user_id);

create table if not exists public.user_settings (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null unique references auth.users (id) on delete cascade,
  display_name text,
  ui_scale     text not null default 'medium',
  language     text not null default 'en',
  theme_color  text not null default 'blue',
  custom_color text not null default '#2563eb',
  theme_mode   text not null default 'dark',
  updated_at   timestamptz not null default now()
);

create table if not exists public.user_profile (
  id                        uuid primary key default gen_random_uuid(),
  user_id                   uuid not null unique references auth.users (id) on delete cascade,
  streak                    integer not null default 0,
  last_activity_date        date,
  streak_recovery_available boolean not null default true,
  updated_at                timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Row Level Security: every row is visible and writable only by its owner.
-- ---------------------------------------------------------------------------

alter table public.tasks         enable row level security;
alter table public.user_settings enable row level security;
alter table public.user_profile  enable row level security;

drop policy if exists "tasks_owner_all" on public.tasks;
create policy "tasks_owner_all" on public.tasks
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "user_settings_owner_all" on public.user_settings;
create policy "user_settings_owner_all" on public.user_settings
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "user_profile_owner_all" on public.user_profile;
create policy "user_profile_owner_all" on public.user_profile
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- updated_at maintenance
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists tasks_set_updated_at on public.tasks;
create trigger tasks_set_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

drop trigger if exists user_settings_set_updated_at on public.user_settings;
create trigger user_settings_set_updated_at
  before update on public.user_settings
  for each row execute function public.set_updated_at();

drop trigger if exists user_profile_set_updated_at on public.user_profile;
create trigger user_profile_set_updated_at
  before update on public.user_profile
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Provision settings and profile rows for every new auth user.
-- SECURITY DEFINER is required to write past RLS; search_path is pinned so
-- the function cannot be hijacked by objects in other schemas.
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.user_profile (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  insert into public.user_settings (user_id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name')
  )
  on conflict (user_id) do nothing;

  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
