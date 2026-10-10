import { describe, expect, it } from 'vitest';
import { daysBetween, isoWeekKey, toLocalISODate } from './date.js';

describe('toLocalISODate', () => {
  it('formats a local date as YYYY-MM-DD with zero padding', () => {
    expect(toLocalISODate(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(toLocalISODate(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31');
  });
});

describe('daysBetween', () => {
  it('counts whole calendar days', () => {
    expect(daysBetween('2026-10-06', '2026-10-07')).toBe(1);
    expect(daysBetween('2026-10-07', '2026-10-07')).toBe(0);
    expect(daysBetween('2026-10-07', '2026-10-01')).toBe(-6);
  });

  it('handles month, leap-year and year boundaries', () => {
    expect(daysBetween('2028-02-28', '2028-03-01')).toBe(2);
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1);
  });

  it('is not affected by daylight-saving transitions', () => {
    // Clocks change in late March / late October in many time zones.
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2);
    expect(daysBetween('2026-10-24', '2026-10-26')).toBe(2);
  });
});

describe('isoWeekKey', () => {
  it('groups Monday..Sunday into one ISO week', () => {
    expect(isoWeekKey('2026-10-05')).toBe(isoWeekKey('2026-10-11'));
    expect(isoWeekKey('2026-10-11')).not.toBe(isoWeekKey('2026-10-12'));
  });

  it('assigns early-January days to the previous ISO year when required', () => {
    // 2027-01-01 is a Friday, which belongs to ISO week 53 of 2026.
    expect(isoWeekKey('2027-01-01')).toBe('2026-W53');
    expect(isoWeekKey('2027-01-04')).toBe('2027-W01');
  });
});
