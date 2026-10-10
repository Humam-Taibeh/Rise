/**
 * Calendar-day helpers. Days are "YYYY-MM-DD" strings in the user's local
 * time zone, which is also the format of a Postgres `date` column.
 */

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** @returns {string} today (or `date`) as YYYY-MM-DD in local time */
export const toLocalISODate = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const toUTCDay = (isoDate) => {
  const [y, m, d] = isoDate.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

/** Whole calendar days from `fromISO` to `toISO` (negative if reversed). */
export const daysBetween = (fromISO, toISO) =>
  Math.round((toUTCDay(toISO) - toUTCDay(fromISO)) / MS_PER_DAY);

/** ISO-8601 week key, e.g. "2026-W41". */
export const isoWeekKey = (isoDate) => {
  const date = new Date(toUTCDay(isoDate));
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - day);
  const yearStart = Date.UTC(date.getUTCFullYear(), 0, 1);
  const week = Math.ceil(((date - yearStart) / MS_PER_DAY + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
};
