/**
 * The calendar date of `date` in the device's local time zone, as `YYYY-MM-DD`.
 * Built from local getters on purpose: `toISOString()` is UTC and would put a
 * just-after-midnight check on the previous day east of Greenwich.
 */
export function localDateKey(date: Date): string {
  const y = String(date.getFullYear()).padStart(4, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * The calendar date before `key` (`YYYY-MM-DD`), as `YYYY-MM-DD`.
 * Works in UTC, which has no daylight saving, so it is a pure calendar step
 * whatever the device's zone. `Date.UTC` rolls day 0 into the previous month.
 */
export function previousDateKey(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d - 1));
  const yy = String(date.getUTCFullYear()).padStart(4, '0');
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}
