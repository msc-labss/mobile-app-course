import AsyncStorage from '@react-native-async-storage/async-storage';
import { beforeEach, describe, expect, it } from '@jest/globals';

import { addHabit, emptyAppData, toggleCheckIn } from './habits';
import {
  CORRUPT_BACKUP_KEY,
  loadAppData,
  parseAppData,
  saveAppData,
  STORAGE_KEY,
} from './storage';

const now = new Date('2026-12-01T09:00:00.000Z');

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('loadAppData', () => {
  it('returns empty data when nothing was saved', async () => {
    expect(await loadAppData()).toEqual(emptyAppData());
  });

  it('round-trips habits in order and check-ins, including earlier dates', async () => {
    let data = emptyAppData();
    data = addHabit(data, 'Drink water', 'a', now);
    data = addHabit(data, 'Stretch', 'b', now);
    data = toggleCheckIn(data, 'a', '2026-11-30');
    data = toggleCheckIn(data, 'a', '2026-12-01');
    await saveAppData(data);

    const loaded = await loadAppData();
    expect(loaded).toEqual(data);
    expect(loaded.habits.map((h) => h.name)).toEqual(['Drink water', 'Stretch']);
    expect(loaded.checkIns.a).toEqual(['2026-11-30', '2026-12-01']);
  });

  it('returns empty data for bad JSON and keeps a backup of it', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, '{not json');
    expect(await loadAppData()).toEqual(emptyAppData());
    expect(await AsyncStorage.getItem(CORRUPT_BACKUP_KEY)).toBe('{not json');
  });

  it('returns empty data for the wrong shape and keeps a backup of it', async () => {
    const raw = JSON.stringify({ version: 1, habits: 'nope', checkIns: {} });
    await AsyncStorage.setItem(STORAGE_KEY, raw);
    expect(await loadAppData()).toEqual(emptyAppData());
    expect(await AsyncStorage.getItem(CORRUPT_BACKUP_KEY)).toBe(raw);
  });

  it('does not write a backup for valid data', async () => {
    await saveAppData(addHabit(emptyAppData(), 'Walk', 'a', now));
    await loadAppData();
    expect(await AsyncStorage.getItem(CORRUPT_BACKUP_KEY)).toBeNull();
  });
});

describe('parseAppData', () => {
  const valid = {
    version: 1,
    habits: [{ id: 'a', name: 'Walk', createdAt: '2026-12-01T09:00:00.000Z' }],
    checkIns: { a: ['2026-12-01'] },
  };

  it('accepts valid version-1 data', () => {
    expect(parseAppData(JSON.stringify(valid))).toEqual(valid);
  });

  it.each([
    ['not JSON', '{'],
    ['null', 'null'],
    ['an array', '[]'],
    ['another version', JSON.stringify({ ...valid, version: 2 })],
    ['a habit without a name', JSON.stringify({ ...valid, habits: [{ id: 'a', createdAt: 'x' }] })],
    ['check-ins that are not date lists', JSON.stringify({ ...valid, checkIns: { a: [1] } })],
    ['missing check-ins', JSON.stringify({ version: 1, habits: [] })],
  ])('rejects %s', (_label, raw) => {
    expect(parseAppData(raw)).toBeNull();
  });
});
