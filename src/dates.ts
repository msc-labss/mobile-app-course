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
