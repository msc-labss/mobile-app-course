import { describe, expect, it } from '@jest/globals';

import { addHabit, AppData, emptyAppData, isDoneOn, toggleCheckIn } from './habits';

const now = new Date('2026-12-01T09:00:00.000Z');

function withHabits(...names: string[]): AppData {
  return names.reduce((data, name, i) => addHabit(data, name, `id${i + 1}`, now), emptyAppData());
}

function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

describe('addHabit', () => {
  it('adds a habit with its id, name, and creation time', () => {
    const data = addHabit(emptyAppData(), 'Drink water', 'a', now);
    expect(data.habits).toEqual([
      { id: 'a', name: 'Drink water', createdAt: '2026-12-01T09:00:00.000Z' },
    ]);
  });

  it('trims surrounding whitespace', () => {
    const data = addHabit(emptyAppData(), '  Read 10 pages  ', 'a', now);
    expect(data.habits[0].name).toBe('Read 10 pages');
  });

  it('ignores an empty name', () => {
    const before = withHabits('Walk');
    expect(addHabit(before, '', 'x', now)).toBe(before);
  });

  it('ignores a whitespace-only name', () => {
    const before = withHabits('Walk');
    expect(addHabit(before, '   ', 'x', now)).toBe(before);
  });

  it('allows two habits with the same name', () => {
    const data = withHabits('Walk', 'Walk');
    expect(data.habits.map((h) => [h.id, h.name])).toEqual([
      ['id1', 'Walk'],
      ['id2', 'Walk'],
    ]);
  });

  it('appends new habits at the end', () => {
    const data = withHabits('Drink water', 'Stretch', 'Read');
    expect(data.habits.map((h) => h.name)).toEqual(['Drink water', 'Stretch', 'Read']);
  });
});

describe('check-ins', () => {
  it('checks a habit off for a date', () => {
    const data = toggleCheckIn(withHabits('Drink water'), 'id1', '2026-12-01');
    expect(isDoneOn(data, 'id1', '2026-12-01')).toBe(true);
  });

  it('unchecks a habit that was done on that date', () => {
    const checked = toggleCheckIn(withHabits('Drink water'), 'id1', '2026-12-01');
    const unchecked = toggleCheckIn(checked, 'id1', '2026-12-01');
    expect(isDoneOn(unchecked, 'id1', '2026-12-01')).toBe(false);
  });

  it('leaves other habits unaffected', () => {
    const data = toggleCheckIn(withHabits('Drink water', 'Stretch'), 'id1', '2026-12-01');
    expect(isDoneOn(data, 'id2', '2026-12-01')).toBe(false);
  });

  it('reads a new date as not done', () => {
    const data = toggleCheckIn(withHabits('Drink water'), 'id1', '2026-11-30');
    expect(isDoneOn(data, 'id1', '2026-12-01')).toBe(false);
  });

  it('keeps earlier dates after checking a new date, sorted', () => {
    let data = withHabits('Drink water');
    data = toggleCheckIn(data, 'id1', '2026-12-01');
    data = toggleCheckIn(data, 'id1', '2026-11-30');
    expect(data.checkIns.id1).toEqual(['2026-11-30', '2026-12-01']);
  });

  it('unchecking removes only that date', () => {
    let data = withHabits('Drink water');
    data = toggleCheckIn(data, 'id1', '2026-11-30');
    data = toggleCheckIn(data, 'id1', '2026-12-01');
    data = toggleCheckIn(data, 'id1', '2026-12-01');
    expect(data.checkIns.id1).toEqual(['2026-11-30']);
  });
});

describe('immutability', () => {
  it('addHabit does not mutate its input', () => {
    const before = deepFreeze(withHabits('Walk'));
    const snapshot = structuredClone(before);
    const after = addHabit(before, 'Stretch', 'x', now);
    expect(before).toEqual(snapshot);
    expect(after).not.toBe(before);
  });

  it('toggleCheckIn does not mutate its input', () => {
    const before = deepFreeze(
      toggleCheckIn(withHabits('Walk', 'Stretch'), 'id1', '2026-11-30'),
    );
    const snapshot = structuredClone(before);
    const checked = toggleCheckIn(before, 'id1', '2026-12-01');
    const unchecked = toggleCheckIn(before, 'id1', '2026-11-30');
    expect(before).toEqual(snapshot);
    expect(checked.checkIns).not.toBe(before.checkIns);
    expect(unchecked.checkIns).not.toBe(before.checkIns);
  });
});
