import { describe, expect, it } from 'vitest';
import { currentStreak, recentDays, recordActivity } from './streak.js';

const state = (streak, lastActivityDate, recoveryAvailable = true) => ({
  streak,
  lastActivityDate,
  recoveryAvailable,
});

// 2026-10-07 is a Wednesday; ISO week 41 runs Mon 10-05 .. Sun 10-11.
describe('recordActivity', () => {
  it('starts a streak of 1 on the first ever activity', () => {
    expect(recordActivity(state(0, null), '2026-10-07')).toMatchObject({
      streak: 1,
      lastActivityDate: '2026-10-07',
      changed: true,
    });
  });

  it('does nothing when the user was already active today', () => {
    const result = recordActivity(state(4, '2026-10-07'), '2026-10-07');
    expect(result.changed).toBe(false);
    expect(result.streak).toBe(4);
  });

  it('grows the streak on consecutive days', () => {
    expect(recordActivity(state(4, '2026-10-06'), '2026-10-07').streak).toBe(5);
  });

  it('grows across month and year boundaries', () => {
    expect(recordActivity(state(2, '2026-10-31'), '2026-11-01').streak).toBe(3);
    expect(recordActivity(state(9, '2026-12-31'), '2027-01-01').streak).toBe(
      10
    );
  });

  it('forgives a single missed day once, consuming the weekly recovery', () => {
    const result = recordActivity(state(4, '2026-10-06', true), '2026-10-08');
    expect(result).toMatchObject({ streak: 5, recoveryAvailable: false });
  });

  it('resets after a single missed day when the recovery is already used', () => {
    const result = recordActivity(state(4, '2026-10-06', false), '2026-10-08');
    expect(result).toMatchObject({ streak: 1, recoveryAvailable: false });
  });

  it('resets after missing two or more days', () => {
    expect(recordActivity(state(10, '2026-10-01'), '2026-10-07').streak).toBe(
      1
    );
  });

  it('restores the recovery when activity crosses into a new ISO week', () => {
    // Sunday (week 41) -> Monday (week 42)
    const result = recordActivity(state(6, '2026-10-11', false), '2026-10-12');
    expect(result).toMatchObject({ streak: 7, recoveryAvailable: true });
  });

  it('can use the restored recovery for a gap that spans the week boundary', () => {
    // Saturday (week 41), missed Sunday, active Monday (week 42)
    const result = recordActivity(state(6, '2026-10-10', false), '2026-10-12');
    expect(result).toMatchObject({ streak: 7, recoveryAvailable: false });
  });
});

describe('currentStreak', () => {
  it('is 0 without any activity', () => {
    expect(currentStreak(state(0, null), '2026-10-07')).toBe(0);
  });

  it('stays alive through today and yesterday', () => {
    expect(currentStreak(state(3, '2026-10-07'), '2026-10-07')).toBe(3);
    expect(currentStreak(state(3, '2026-10-06'), '2026-10-07')).toBe(3);
  });

  it('stays alive one extra day only while a recovery is available', () => {
    expect(currentStreak(state(3, '2026-10-05', true), '2026-10-07')).toBe(3);
    expect(currentStreak(state(3, '2026-10-05', false), '2026-10-07')).toBe(0);
  });

  it('is broken after a longer gap', () => {
    expect(currentStreak(state(30, '2026-10-01'), '2026-10-07')).toBe(0);
  });
});

describe('recentDays', () => {
  it('returns the last 7 days ending today, oldest first', () => {
    const days = recentDays(state(0, null), '2026-10-07');
    expect(days.map((d) => d.date)).toEqual([
      '2026-10-01',
      '2026-10-02',
      '2026-10-03',
      '2026-10-04',
      '2026-10-05',
      '2026-10-06',
      '2026-10-07',
    ]);
    expect(days.every((d) => !d.active)).toBe(true);
  });

  it('marks the days of the current streak as active', () => {
    const days = recentDays(state(3, '2026-10-06'), '2026-10-07');
    expect(days.filter((d) => d.active).map((d) => d.date)).toEqual([
      '2026-10-04',
      '2026-10-05',
      '2026-10-06',
    ]);
  });

  it('marks nothing once the streak is broken', () => {
    expect(
      recentDays(state(5, '2026-09-20'), '2026-10-07').some((d) => d.active)
    ).toBe(false);
  });
});
