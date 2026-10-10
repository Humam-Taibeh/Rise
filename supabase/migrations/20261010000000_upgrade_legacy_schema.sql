-- Rise: upgrade databases created from the old root-level SQL scripts
--
-- The old scripts (database_setup.sql / FRESH_START_COMPLETE.sql) declared
-- camelCase columns without quotes, so Postgres stored them lower-cased
-- (displayname, uiscale, ...). The app sent camelCase keys, so every settings
-- and streak write was rejected by PostgREST. This migration renames those
-- columns to snake_case, adds the columns the app needs, normalizes legacy
-- values, and drops the duplicate policies the old scripts created.
--
-- On a database created from the initial schema migration this is a no-op.

do $$
declare
  r record;
begin
  for r in
    select * from (values
      ('user_settings', 'displayname',             'display_name'),
      ('user_settings', 'uiscale',                 'ui_scale'),
      ('user_settings', 'themecolor',              'theme_color'),
      ('user_settings', 'customcolor',             'custom_color'),
      ('user_profile',  'lastactivitydate',        'last_activity_date'),
      ('user_profile',  'streakrecoveryavailable', 'streak_recovery_available')
    ) as t(tbl, old_name, new_name)
  loop
    if exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = r.tbl and column_name = r.old_name
    ) and not exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = r.tbl and column_name = r.new_name
    ) then
      execute format('alter table public.%I rename column %I to %I', r.tbl, r.old_name, r.new_name);
    end if;
  end loop;
end;
$$;

alter table public.user_settings add column if not exists theme_mode text;

-- Normalize legacy values so the constraints migration can validate them.
update public.tasks set status = 'processing'
  where status is null or status not in ('processing', 'completed', 'missed');
update public.tasks set timeslot = 'all'
  where timeslot is null or timeslot not in ('morning', 'daytime', 'night', 'all');
update public.tasks set priority = 'medium'
  where priority is null or priority not in ('low', 'medium', 'high');
update public.tasks set category = 'other'
  where category is null or category not in ('work', 'health', 'learning', 'personal', 'other');

update public.user_settings set ui_scale = 'medium'
  where ui_scale is null or ui_scale not in ('small', 'medium', 'large');
update public.user_settings set language = 'en'
  where language is null or language not in ('en', 'ar');
update public.user_settings set theme_color = 'blue'
  where theme_color is null
     or theme_color not in ('red', 'purple', 'blue', 'orange', 'green', 'pink', 'cyan', 'indigo', 'custom');
update public.user_settings set custom_color = '#2563eb'
  where custom_color is null or custom_color !~ '^#[0-9a-fA-F]{6}$';
update public.user_settings set theme_mode = 'dark'
  where theme_mode is null or theme_mode not in ('dark', 'light');

update public.user_profile set streak = 0 where streak is null or streak < 0;
update public.user_profile set streak_recovery_available = true where streak_recovery_available is null;

-- Align column types, defaults and nullability with the initial schema.
alter table public.tasks
  alter column category type text,
  alter column priority type text,
  alter column status   set default 'processing', alter column status   set not null,
  alter column timeslot set default 'all',        alter column timeslot set not null,
  alter column priority set default 'medium',     alter column priority set not null,
  alter column category set default 'other',      alter column category set not null;

alter table public.user_settings
  alter column ui_scale     set default 'medium',  alter column ui_scale     set not null,
  alter column language     set default 'en',      alter column language     set not null,
  alter column theme_color  set default 'blue',    alter column theme_color  set not null,
  alter column custom_color set default '#2563eb', alter column custom_color set not null,
  alter column theme_mode   set default 'dark',    alter column theme_mode   set not null;

alter table public.user_profile
  alter column streak                    set default 0,    alter column streak                    set not null,
  alter column streak_recovery_available set default true, alter column streak_recovery_available set not null;

-- Policies created by the old scripts. The owner-only policies from the
-- initial schema migration replace all of them.
drop policy if exists "Users can manage their own tasks"    on public.tasks;
drop policy if exists "Users can view their own tasks"      on public.tasks;
drop policy if exists "Users can insert their own tasks"    on public.tasks;
drop policy if exists "Users can update their own tasks"    on public.tasks;
drop policy if exists "Users can delete their own tasks"    on public.tasks;
drop policy if exists "Users can manage their own settings" on public.user_settings;
drop policy if exists "Users can view their own settings"   on public.user_settings;
drop policy if exists "Users can insert their own settings" on public.user_settings;
drop policy if exists "Users can update their own settings" on public.user_settings;
drop policy if exists "Users can manage their own profile"  on public.user_profile;
drop policy if exists "Users can view their own profile"    on public.user_profile;
drop policy if exists "Users can insert their own profile"  on public.user_profile;
drop policy if exists "Users can update their own profile"  on public.user_profile;
