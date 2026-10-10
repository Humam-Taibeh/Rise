import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, THEME_COLORS } from '../../config/app.js';
import { allowedKeys, allowedValues } from '../../test/rulesSource.js';
import { fromStored, toStored } from './useSettings.js';

describe('settings storage mapping', () => {
  it('keeps known keys and trims the display name', () => {
    expect(
      toStored({ displayName: '  Humam ', themeMode: 'light', extra: 1 })
    ).toEqual({ displayName: 'Humam', themeMode: 'light' });
  });

  it('fills missing values with defaults', () => {
    expect(fromStored({ themeMode: 'light' })).toEqual({
      ...DEFAULT_SETTINGS,
      themeMode: 'light',
    });
    expect(fromStored(undefined)).toEqual(DEFAULT_SETTINGS);
  });

  it('round-trips the defaults', () => {
    expect(fromStored(toStored(DEFAULT_SETTINGS))).toEqual(DEFAULT_SETTINGS);
  });
});

describe('settings agree with firestore.rules', () => {
  it('only stores keys the rules accept', () => {
    expect(Object.keys(toStored(DEFAULT_SETTINGS)).sort()).toEqual(
      allowedKeys('s')
    );
  });

  it('offers exactly the theme colors the rules accept', () => {
    expect(allowedValues('s.themeColor')).toEqual(
      [...Object.keys(THEME_COLORS), 'custom'].sort()
    );
  });

  it('uses defaults the rules accept', () => {
    expect(allowedValues('s.uiScale')).toContain(DEFAULT_SETTINGS.uiScale);
    expect(allowedValues('s.language')).toContain(DEFAULT_SETTINGS.language);
    expect(allowedValues('s.themeMode')).toContain(DEFAULT_SETTINGS.themeMode);
  });
});
