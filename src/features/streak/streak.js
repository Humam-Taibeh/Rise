/**
 * Streak rules (pure functions, unit-tested in streak.test.js).
 *
 * - Completing at least one task on a calendar day counts as activity.
 * - Activity on consecutive days grows the streak by one per day.
 * - Missing exactly one day is forgiven once per ISO week ("weekly
 *   recovery"); the recovery is restored when activity crosses into a new
 *   week.
 * - Any other gap starts a new streak at 1.
 *
 * State shape: { streak: number, lastActivityDate: "YYYY-MM-DD" | null,
 *                recoveryAvailable: boolean }
 */

import { daysBetween, isoWeekKey, toLocalISODate } from '../../lib/date.js';

/**
 * Apply a day of activity.
 * @param {object} state
 * @param {string} today - YYYY-MM-DD
 * @returns {object} the next state plus `changed`
 */
export const recordActivity = (state, today) => {
  const { streak, lastActivityDate } = state;
  if (lastActivityDate === today) return { ...state, changed: false };

  let recoveryAvailable = state.recoveryAvailable;
  if (lastActivityDate && isoWeekKey(lastActivityDate) !== isoWeekKey(today)) {
    recoveryAvailable = true;
  }

  const gap = lastActivityDate ? daysBetween(lastActivityDate, today) : null;
  let next;
  if (gap === 1) {
    next = streak + 1;
  } else if (gap === 2 && recoveryAvailable && streak > 0) {
    next = streak + 1;
    recoveryAvailable = false;
  } else {
    next = 1;
  }

  return {
    streak: next,
    lastActivityDate: today,
    recoveryAvailable,
    changed: true,
  };
};

/**
 * The streak to display today: still alive if the last activity was today,
 * yesterday, or two days ago with a recovery in hand.
 */
export const currentStreak = (state, today) => {
  const { streak, lastActivityDate, recoveryAvailable } = state;
  if (!lastActivityDate || !streak) return 0;
  const gap = daysBetween(lastActivityDate, today);
  if (gap <= 1) return streak;
  if (gap === 2 && recoveryAvailable) return streak;
  return 0;
};

/**
 * The last `count` calendar days ending today, oldest first, each flagged
 * active if it falls inside the current streak run.
 * @returns {{date: string, active: boolean}[]}
 */
export const recentDays = (state, today, count = 7) => {
  const alive = currentStreak(state, today);
  const [y, m, d] = today.split('-').map(Number);
  const days = [];
  for (let offset = count - 1; offset >= 0; offset--) {
    const date = toLocalISODate(new Date(y, m - 1, d - offset));
    const beforeLast = state.lastActivityDate
      ? daysBetween(date, state.lastActivityDate)
      : -1;
    days.push({
      date,
      active: alive > 0 && beforeLast >= 0 && beforeLast < alive,
    });
  }
  return days;
};
