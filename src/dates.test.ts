import { describe, expect, it } from '@jest/globals';

import { localDateKey, previousDateKey } from './dates';

// Run in a zone ahead of UTC so a UTC-based implementation would fail the
// just-after-midnight case (00:30 in Istanbul is 21:30 UTC the day before).
process.env.TZ = 'Europe/Istanbul';

describe('localDateKey', () => {
  it('zero-pads a single-digit month and day', () => {
    expect(localDateKey(new Date(2026, 0, 5, 12, 0))).toBe('2026-01-05');
  });

  it('keeps a 23:59 local check on that evening’s date', () => {
    expect(localDateKey(new Date(2026, 10, 30, 23, 59))).toBe('2026-11-30');
  });

  it('puts a 00:30 local check on the new date', () => {
    const justAfterMidnight = new Date(2026, 11, 1, 0, 30);
    expect(justAfterMidnight.toISOString().slice(0, 10)).toBe('2026-11-30');
    expect(localDateKey(justAfterMidnight)).toBe('2026-12-01');
  });
});

describe('previousDateKey', () => {
  it('steps back one day within a month', () => {
    expect(previousDateKey('2026-12-15')).toBe('2026-12-14');
  });

  it('rolls back into the previous month', () => {
    expect(previousDateKey('2026-12-01')).toBe('2026-11-30');
  });

  it('rolls back into the previous year', () => {
    expect(previousDateKey('2027-01-01')).toBe('2026-12-31');
  });

  it('lands on the leap day in a leap year', () => {
    expect(previousDateKey('2028-03-01')).toBe('2028-02-29');
  });

  it('lands on 28 February in a non-leap year', () => {
    expect(previousDateKey('2027-03-01')).toBe('2027-02-28');
  });
});
