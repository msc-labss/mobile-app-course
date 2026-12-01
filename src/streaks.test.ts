import { describe, expect, it } from '@jest/globals';

import { localDateKey } from './dates';
import { addHabit, emptyAppData, toggleCheckIn } from './habits';
import { currentStreak, streakLabel } from './streaks';

// Tests run in Europe/Berlin (jest.global-setup.ts), a zone with daylight
// saving: clocks move on 2026-10-25 and 2027-03-28. Streak math works on date
// keys, so this must not matter.

describe('currentStreak', () => {
  it('counts consecutive days ending today', () => {
    expect(currentStreak(['2026-11-29', '2026-11-30', '2026-12-01'], '2026-12-01')).toBe(3);
  });

  it('stops at a missed day', () => {
    const dates = ['2026-11-27', '2026-11-28', '2026-11-30', '2026-12-01'];
    expect(currentStreak(dates, '2026-12-01')).toBe(2);
  });

  it('is 0 for a habit never done', () => {
    expect(currentStreak([], '2026-12-01')).toBe(0);
  });

  it('counts back from yesterday when not checked yet today', () => {
    expect(currentStreak(['2026-11-28', '2026-11-29', '2026-11-30'], '2026-12-01')).toBe(3);
  });

  it('is 0 when done neither today nor yesterday', () => {
    expect(currentStreak(['2026-11-28', '2026-11-29'], '2026-12-01')).toBe(0);
  });

  it('ignores a check-in dated after today', () => {
    expect(currentStreak(['2026-11-30', '2026-12-01', '2026-12-05'], '2026-12-01')).toBe(2);
  });

  it('goes 2 → 3 → 2 when today is checked and unchecked', () => {
    let data = addHabit(emptyAppData(), 'Drink water', 'id1', new Date(2026, 10, 28));
    data = toggleCheckIn(data, 'id1', '2026-11-29');
    data = toggleCheckIn(data, 'id1', '2026-11-30');
    expect(currentStreak(data.checkIns.id1, '2026-12-01')).toBe(2);

    data = toggleCheckIn(data, 'id1', '2026-12-01');
    expect(currentStreak(data.checkIns.id1, '2026-12-01')).toBe(3);

    data = toggleCheckIn(data, 'id1', '2026-12-01');
    expect(currentStreak(data.checkIns.id1, '2026-12-01')).toBe(2);
  });

  it('counts a 23:59 check and a 00:30 check as two days', () => {
    const lateNight = localDateKey(new Date(2026, 10, 30, 23, 59));
    const justAfterMidnight = localDateKey(new Date(2026, 11, 1, 0, 30));
    expect([lateNight, justAfterMidnight]).toEqual(['2026-11-30', '2026-12-01']);
    expect(currentStreak([lateNight, justAfterMidnight], justAfterMidnight)).toBe(2);
  });

  it('counts across the autumn daylight-saving change', () => {
    expect(currentStreak(['2026-10-24', '2026-10-25', '2026-10-26'], '2026-10-26')).toBe(3);
  });

  it('counts across the spring daylight-saving change', () => {
    expect(currentStreak(['2027-03-27', '2027-03-28', '2027-03-29'], '2027-03-29')).toBe(3);
  });

  it('does not mutate its input', () => {
    const dates = Object.freeze(['2026-11-30', '2026-12-01']);
    expect(currentStreak(dates, '2026-12-01')).toBe(2);
    expect(dates).toEqual(['2026-11-30', '2026-12-01']);
  });
});

describe('streakLabel', () => {
  it('shows nothing for 0', () => {
    expect(streakLabel(0)).toBeNull();
  });

  it('uses the singular for 1', () => {
    expect(streakLabel(1)).toBe('1 day');
  });

  it('uses the plural for 2', () => {
    expect(streakLabel(2)).toBe('2 days');
  });

  it('uses the plural for 10', () => {
    expect(streakLabel(10)).toBe('10 days');
  });
});
