/**
 * Runs every migration against a real Postgres (PGlite, in-process) with a
 * minimal stand-in for Supabase's `auth` schema, then checks Row Level
 * Security, constraints, triggers and the legacy-schema upgrade path.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const here = path.dirname(fileURLToPath(import.meta.url));
const migrationsDir = path.join(here, '..', 'migrations');
const migrations = fs
  .readdirSync(migrationsDir)
  .filter((f) => f.endsWith('.sql'))
  .sort()
  .map((f) => fs.readFileSync(path.join(migrationsDir, f), 'utf8'));

const ALICE = '11111111-1111-1111-1111-111111111111';
const BOB = '22222222-2222-2222-2222-222222222222';

// Just enough of Supabase for the migrations and policies to run.
const SUPABASE_STUB = `
  create role anon nologin;
  create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}'::jsonb);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
`;

// Supabase grants table privileges to these roles by default; RLS is what
// actually restricts access.
const SUPABASE_GRANTS = `
  grant usage on schema public to anon, authenticated;
  grant all on all tables in schema public to anon, authenticated;
`;

// The script this project used before supabase/migrations existed.
const LEGACY_SCHEMA = `
  create table tasks (
    id uuid default gen_random_uuid() primary key,
    user_id uuid not null references auth.users(id) on delete cascade,
    title text not null, emoji text, status text default 'default', timeslot text default 'all',
    priority text default 'medium', due_date date, category text, description text,
    created_at timestamptz default now(), updated_at timestamptz default now()
  );
  create table user_settings (
    id uuid default gen_random_uuid() primary key,
    user_id uuid not null references auth.users(id) on delete cascade unique,
    displayName text, uiScale text default 'medium', language text default 'en',
    themeColor text default 'red', customColor text default '#dc2626', updated_at timestamptz default now()
  );
  create table user_profile (
    id uuid default gen_random_uuid() primary key,
    user_id uuid not null references auth.users(id) on delete cascade unique,
    streak integer default 0, lastActivityDate date, streakRecoveryAvailable boolean default false,
    updated_at timestamptz default now()
  );
  alter table tasks enable row level security;
  alter table user_settings enable row level security;
  alter table user_profile enable row level security;
  create policy "Users can manage their own tasks" on tasks
    for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
  create policy "Users can view their own settings" on user_settings for select using (auth.uid() = user_id);
  create policy "Users can update their own settings" on user_settings for update using (auth.uid() = user_id);
  create policy "Users can manage their own profile" on user_profile
    for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
`;

const migrate = async (db) => {
  for (const sql of migrations) await db.exec(sql);
  await db.exec(SUPABASE_GRANTS);
};

/** Run a query as an authenticated user (or anonymously when uid is null). */
const as = async (db, uid, sql) => {
  await db.exec(`set role ${uid ? 'authenticated' : 'anon'}`);
  await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [
    uid ?? '',
  ]);
  try {
    return await db.query(sql);
  } finally {
    await db.exec('reset role');
  }
};

const count = async (db, sql) => (await db.query(sql)).rows[0].n;

const securityChecks = (getDb) => {
  it('enables RLS on every public table', async () => {
    const { rows } = await getDb().query(
      `select relname from pg_class
       where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity`
    );
    expect(rows).toEqual([]);
  });

  it('shows each user only their own tasks', async () => {
    const db = getDb();
    const visible = await as(db, ALICE, 'select user_id from public.tasks');
    expect(visible.rows.length).toBeGreaterThan(0);
    expect(visible.rows.every((r) => r.user_id === ALICE)).toBe(true);
  });

  it('shows anonymous callers nothing', async () => {
    const db = getDb();
    for (const table of ['tasks', 'user_settings', 'user_profile']) {
      expect(
        (await as(db, null, `select * from public.${table}`)).rows
      ).toEqual([]);
    }
  });

  it("blocks reading, changing or deleting another user's rows", async () => {
    const db = getDb();
    expect(
      (
        await as(
          db,
          ALICE,
          `select * from public.user_settings where user_id = '${BOB}'`
        )
      ).rows
    ).toEqual([]);
    expect(
      (
        await as(
          db,
          ALICE,
          `update public.tasks set title = 'x' where user_id = '${BOB}'`
        )
      ).affectedRows
    ).toBe(0);
    expect(
      (
        await as(
          db,
          ALICE,
          `delete from public.user_profile where user_id = '${BOB}'`
        )
      ).affectedRows
    ).toBe(0);
    expect(
      await count(
        db,
        `select count(*)::int n from public.tasks where user_id = '${BOB}'`
      )
    ).toBe(1);
  });

  it('blocks creating rows for, or handing rows to, another user', async () => {
    const db = getDb();
    await expect(
      as(
        db,
        ALICE,
        `insert into public.tasks (user_id, title) values ('${BOB}', 'x')`
      )
    ).rejects.toThrow();
    await expect(
      as(
        db,
        ALICE,
        `update public.tasks set user_id = '${BOB}' where user_id = '${ALICE}'`
      )
    ).rejects.toThrow();
  });

  it('rejects values outside the allowed sets', async () => {
    const db = getDb();
    const bad = [
      `insert into public.tasks (user_id, title, status) values ('${ALICE}', 'x', 'default')`,
      `insert into public.tasks (user_id, title) values ('${ALICE}', '   ')`,
      `update public.user_settings set custom_color = 'red' where user_id = '${ALICE}'`,
      `update public.user_profile set streak = -1 where user_id = '${ALICE}'`,
    ];
    for (const sql of bad) await expect(as(db, ALICE, sql)).rejects.toThrow();
  });

  it('lets users write their own settings and streak with the app column names', async () => {
    const db = getDb();
    const settings = await as(
      db,
      ALICE,
      `update public.user_settings set display_name = 'Alice', ui_scale = 'large', theme_color = 'custom',
         custom_color = '#123456', theme_mode = 'light', language = 'ar' where user_id = '${ALICE}'`
    );
    expect(settings.affectedRows).toBe(1);
    const profile = await as(
      db,
      ALICE,
      `update public.user_profile set streak = 3, last_activity_date = '2026-10-10',
         streak_recovery_available = false where user_id = '${ALICE}'`
    );
    expect(profile.affectedRows).toBe(1);
  });

  it('bumps updated_at on update', async () => {
    const db = getDb();
    const before = (
      await db.query(
        `select updated_at from public.tasks where user_id = '${ALICE}' limit 1`
      )
    ).rows[0];
    await new Promise((r) => setTimeout(r, 10));
    await as(
      db,
      ALICE,
      `update public.tasks set status = 'completed' where user_id = '${ALICE}'`
    );
    const after = (
      await db.query(
        `select updated_at from public.tasks where user_id = '${ALICE}' limit 1`
      )
    ).rows[0];
    expect(after.updated_at.getTime()).toBeGreaterThan(
      before.updated_at.getTime()
    );
  });

  it('can re-run every migration without errors or data loss', async () => {
    const db = getDb();
    const tasksBefore = await count(
      db,
      'select count(*)::int n from public.tasks'
    );
    await migrate(db);
    expect(await count(db, 'select count(*)::int n from public.tasks')).toBe(
      tasksBefore
    );
  });
};

describe('fresh database', () => {
  let db;

  beforeAll(async () => {
    db = new PGlite();
    await db.exec(SUPABASE_STUB);
    await migrate(db);
    await db.exec(`insert into auth.users (id, email, raw_user_meta_data) values
      ('${ALICE}', 'alice@example.com', '{"full_name": "Alice A."}'),
      ('${BOB}', 'bob@example.com', '{}')`);
    await db.exec(
      `insert into public.tasks (user_id, title) values ('${ALICE}', 'a1'), ('${BOB}', 'b1')`
    );
  });

  afterAll(() => db.close());

  it('provisions settings and profile rows on sign-up', async () => {
    const { rows } = await db.query(
      'select user_id, display_name from public.user_settings order by user_id'
    );
    expect(rows).toEqual([
      { user_id: ALICE, display_name: 'Alice A.' },
      { user_id: BOB, display_name: null },
    ]);
    expect(
      await count(db, 'select count(*)::int n from public.user_profile')
    ).toBe(2);
  });

  it('gives new tasks valid defaults', async () => {
    const { rows } = await db.query(
      `select status, timeslot, priority, category from public.tasks limit 1`
    );
    expect(rows[0]).toEqual({
      status: 'processing',
      timeslot: 'all',
      priority: 'medium',
      category: 'other',
    });
  });

  securityChecks(() => db);
});

describe('legacy database upgrade', () => {
  let db;

  beforeAll(async () => {
    db = new PGlite();
    await db.exec(SUPABASE_STUB);
    await db.exec(LEGACY_SCHEMA);
    await db.exec(
      `insert into auth.users (id, email) values ('${ALICE}', 'a@x.com'), ('${BOB}', 'b@x.com')`
    );
    await db.exec(`
      insert into user_settings (user_id, displayName, uiScale) values ('${ALICE}', 'Legacy Alice', 'default'), ('${BOB}', null, 'medium');
      insert into user_profile (user_id, streak, lastActivityDate) values ('${ALICE}', 4, '2026-10-01'), ('${BOB}', 0, null);
      insert into tasks (user_id, title, status, category) values
        ('${ALICE}', 'legacy default', 'default', null),
        ('${ALICE}', 'legacy done', 'completed', 'work'),
        ('${BOB}', 'bob task', 'processing', 'social');
    `);
    await migrate(db);
  });

  afterAll(() => db.close());

  it('renames the lower-cased legacy columns to snake_case', async () => {
    const { rows } = await db.query(
      `select table_name || '.' || column_name as c from information_schema.columns
       where table_schema = 'public' and table_name in ('user_settings', 'user_profile')`
    );
    const columns = rows.map((r) => r.c);
    expect(columns).toEqual(
      expect.arrayContaining([
        'user_settings.display_name',
        'user_settings.ui_scale',
        'user_settings.theme_color',
        'user_settings.custom_color',
        'user_settings.theme_mode',
        'user_profile.last_activity_date',
        'user_profile.streak_recovery_available',
      ])
    );
    expect(
      columns.filter((c) =>
        /displayname|uiscale|themecolor|customcolor|lastactivitydate|streakrecovery/.test(
          c
        )
      )
    ).toEqual([]);
  });

  it('keeps existing data and normalizes invalid values', async () => {
    const settings = (
      await db.query(
        `select display_name, ui_scale, theme_mode from public.user_settings where user_id = '${ALICE}'`
      )
    ).rows[0];
    expect(settings).toEqual({
      display_name: 'Legacy Alice',
      ui_scale: 'medium',
      theme_mode: 'dark',
    });

    const profile = (
      await db.query(
        `select streak, last_activity_date from public.user_profile where user_id = '${ALICE}'`
      )
    ).rows[0];
    expect(profile.streak).toBe(4);

    const tasks = (
      await db.query(
        'select title, status, category from public.tasks order by title'
      )
    ).rows;
    expect(tasks).toEqual([
      { title: 'bob task', status: 'processing', category: 'other' },
      { title: 'legacy default', status: 'processing', category: 'other' },
      { title: 'legacy done', status: 'completed', category: 'work' },
    ]);
  });

  it('replaces the legacy policies with one owner-only policy per table', async () => {
    const { rows } = await db.query(
      `select tablename, count(*)::int n from pg_policies where schemaname = 'public' group by 1 order by 1`
    );
    expect(rows).toEqual([
      { tablename: 'tasks', n: 1 },
      { tablename: 'user_profile', n: 1 },
      { tablename: 'user_settings', n: 1 },
    ]);
  });

  it('provisions rows for users who sign up after the upgrade', async () => {
    const carol = '33333333-3333-3333-3333-333333333333';
    await db.exec(
      `insert into auth.users (id, email) values ('${carol}', 'c@x.com')`
    );
    expect(
      await count(
        db,
        `select count(*)::int n from public.user_settings where user_id = '${carol}'`
      )
    ).toBe(1);
  });

  securityChecks(() => db);
});
