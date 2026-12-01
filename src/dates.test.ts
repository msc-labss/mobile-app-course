import { describe, expect, it } from '@jest/globals';

import { localDateKey, msUntilNextLocalMidnight, previousDateKey } from './dates';

// Tests run in Europe/Berlin (jest.global-setup.ts). It is ahead of UTC, so a
// UTC-based implementation would fail the just-after-midnight case (00:30 on
// 1 December in Berlin is 23:30 UTC the day before), and it has daylight
// saving, so the 23 h and 25 h nights are real.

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

describe('msUntilNextLocalMidnight', () => {
  const MINUTE = 60_000;
  const HOUR = 60 * MINUTE;

  it('is one minute at 23:59:00', () => {
    expect(msUntilNextLocalMidnight(new Date(2026, 10, 15, 23, 59, 0))).toBe(MINUTE);
  });

  it('is a full day at 00:00:00', () => {
    expect(msUntilNextLocalMidnight(new Date(2026, 10, 15, 0, 0, 0))).toBe(24 * HOUR);
  });

  it('rolls over into the next month', () => {
    expect(msUntilNextLocalMidnight(new Date(2026, 10, 30, 23, 0))).toBe(HOUR);
  });

  it('rolls over into the next year', () => {
    expect(msUntilNextLocalMidnight(new Date(2026, 11, 31, 23, 30))).toBe(30 * MINUTE);
  });

  it('is 25 hours on the night after the autumn change', () => {
    expect(msUntilNextLocalMidnight(new Date(2026, 9, 25, 0, 0))).toBe(25 * HOUR);
  });

  it('is 23 hours on the night after the spring change', () => {
    expect(msUntilNextLocalMidnight(new Date(2027, 2, 28, 0, 0))).toBe(23 * HOUR);
  });

  it('is always more than zero', () => {
    // Every few minutes across both change days, plus the last millisecond.
    for (const [y, m, d] of [
      [2026, 9, 24],
      [2027, 2, 27],
    ]) {
      const start = new Date(y, m, d).getTime();
      for (let t = start; t < start + 3 * 24 * HOUR; t += 7 * MINUTE + 1_001) {
        expect(msUntilNextLocalMidnight(new Date(t))).toBeGreaterThan(0);
      }
    }
    expect(msUntilNextLocalMidnight(new Date(2026, 10, 15, 23, 59, 59, 999))).toBe(1);
  });
});
