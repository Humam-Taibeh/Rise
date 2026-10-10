import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, THEME_COLORS } from '../../config/app.js';
import { fromRow, toRow } from './useSettings.js';

describe('settings <-> user_settings row mapping', () => {
  it('maps app keys to snake_case columns', () => {
    expect(
      toRow({
        displayName: ' Humam ',
        uiScale: 'large',
        language: 'ar',
        themeColor: 'custom',
        customColor: '#123456',
        themeMode: 'light',
      })
    ).toEqual({
      display_name: 'Humam',
      ui_scale: 'large',
      language: 'ar',
      theme_color: 'custom',
      custom_color: '#123456',
      theme_mode: 'light',
    });
  });

  it('stores a blank display name as null and drops unknown keys', () => {
    expect(toRow({ displayName: '   ', notificationsEnabled: true })).toEqual({
      display_name: null,
    });
  });

  it('round-trips and fills missing columns with defaults', () => {
    expect(fromRow(toRow(DEFAULT_SETTINGS))).toEqual(DEFAULT_SETTINGS);
    expect(fromRow({ theme_mode: 'light' })).toEqual({
      ...DEFAULT_SETTINGS,
      themeMode: 'light',
    });
    expect(fromRow(null)).toEqual(DEFAULT_SETTINGS);
  });

  it('only writes columns that exist in the schema', () => {
    const schema = fs.readFileSync(
      new URL(
        '../../../supabase/migrations/20260115000000_initial_schema.sql',
        import.meta.url
      ),
      'utf8'
    );
    const table = schema.match(
      /create table if not exists public\.user_settings \(([\s\S]*?)\n\);/
    )[1];
    for (const column of Object.keys(toRow(DEFAULT_SETTINGS))) {
      expect(table).toMatch(new RegExp(`\\n\\s+${column}\\s`));
    }
  });

  it('only offers theme colors the database accepts', () => {
    const sql = fs.readFileSync(
      new URL(
        '../../../supabase/migrations/20261010000001_add_check_constraints.sql',
        import.meta.url
      ),
      'utf8'
    );
    const allowed = sql
      .match(/check \(theme_color in \(([^)]*)\)\)/)[1]
      .replace(/'/g, '')
      .split(/,\s*/);
    expect(allowed.sort()).toEqual(
      [...Object.keys(THEME_COLORS), 'custom'].sort()
    );
  });
});
