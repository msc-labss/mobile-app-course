import { describe, expect, it } from '@jest/globals';

import { localDateKey } from './dates';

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
