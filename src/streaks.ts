import { previousDateKey } from './dates';

/**
 * How many local calendar days in a row a habit was done, given its check-in
 * dates (`YYYY-MM-DD`) and today's date key. Counts back from today if it was
 * done today, otherwise from yesterday, so the streak stays alive until today
 * is over. Dates after today are never visited, so they neither count nor
 * end the streak.
 */
export function currentStreak(dates: readonly string[], todayKey: string): number {
  const done = new Set(dates);
  let day = done.has(todayKey) ? todayKey : previousDateKey(todayKey);
  let n = 0;
  while (done.has(day)) {
    n++;
    day = previousDateKey(day);
  }
  return n;
}

/** The text shown for a streak of `n` days, or `null` when there is none. */
export function streakLabel(n: number): string | null {
  if (n === 0) return null;
  return n === 1 ? '1 day' : `${n} days`;
}
