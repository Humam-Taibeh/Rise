-- Rise: enforce the value sets the app relies on at the database boundary.
-- Constraints are added only if missing, so this file is safe to re-run.

do $$
declare
  c record;
begin
  for c in
    select * from (values
      ('tasks', 'tasks_title_length',   $c$check (char_length(btrim(title)) between 1 and 200)$c$),
      ('tasks', 'tasks_status_valid',   $c$check (status in ('processing', 'completed', 'missed'))$c$),
      ('tasks', 'tasks_timeslot_valid', $c$check (timeslot in ('morning', 'daytime', 'night', 'all'))$c$),
      ('tasks', 'tasks_priority_valid', $c$check (priority in ('low', 'medium', 'high'))$c$),
      ('tasks', 'tasks_category_valid', $c$check (category in ('work', 'health', 'learning', 'personal', 'other'))$c$),
      ('user_settings', 'user_settings_display_name_length', $c$check (display_name is null or char_length(display_name) <= 50)$c$),
      ('user_settings', 'user_settings_ui_scale_valid',      $c$check (ui_scale in ('small', 'medium', 'large'))$c$),
      ('user_settings', 'user_settings_language_valid',      $c$check (language in ('en', 'ar'))$c$),
      ('user_settings', 'user_settings_theme_color_valid',   $c$check (theme_color in ('red', 'purple', 'blue', 'orange', 'green', 'pink', 'cyan', 'indigo', 'custom'))$c$),
      ('user_settings', 'user_settings_custom_color_hex',    $c$check (custom_color ~ '^#[0-9a-fA-F]{6}$')$c$),
      ('user_settings', 'user_settings_theme_mode_valid',    $c$check (theme_mode in ('dark', 'light'))$c$),
      ('user_profile',  'user_profile_streak_non_negative',  $c$check (streak >= 0)$c$)
    ) as t(tbl, name, def)
  loop
    if not exists (
      select 1 from pg_constraint
      where conname = c.name and conrelid = format('public.%I', c.tbl)::regclass
    ) then
      execute format('alter table public.%I add constraint %I %s', c.tbl, c.name, c.def);
    end if;
  end loop;
end;
$$;
