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
 * Milliseconds from `now` until the next local midnight (always > 0).
 * The local constructor rolls months and years over and follows the zone's
 * daylight-saving rules, so the wait is real elapsed time (23 h or 25 h on a
 * change day). Where a zone skips 00:00, it lands on the first valid time,
 * which is still the new date.
 */
export function msUntilNextLocalMidnight(now: Date): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return next.getTime() - now.getTime();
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
