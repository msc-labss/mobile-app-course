import AsyncStorage from '@react-native-async-storage/async-storage';

import { AppData, emptyAppData, Habit } from './habits';

export const STORAGE_KEY = 'habits:data';
export const CORRUPT_BACKUP_KEY = 'habits:data:corrupt';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isHabit(value: unknown): value is Habit {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.createdAt === 'string'
  );
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((v) => typeof v === 'string');
}

/** Parses stored JSON. Returns `null` if it is not valid version-1 app data. */
export function parseAppData(raw: string): AppData | null {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (
    !isRecord(value) ||
    value.version !== 1 ||
    !Array.isArray(value.habits) ||
    !value.habits.every(isHabit) ||
    !isRecord(value.checkIns) ||
    !Object.values(value.checkIns).every(isStringArray)
  ) {
    return null;
  }
  return {
    version: 1,
    habits: value.habits,
    checkIns: value.checkIns as Record<string, string[]>,
  };
}

/**
 * Loads the saved app data. Nothing saved yet → empty data. Unreadable data →
 * the raw string is copied to `CORRUPT_BACKUP_KEY` and empty data is returned.
 */
export async function loadAppData(): Promise<AppData> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (raw === null) return emptyAppData();
  const data = parseAppData(raw);
  if (data === null) {
    await AsyncStorage.setItem(CORRUPT_BACKUP_KEY, raw);
    return emptyAppData();
  }
  return data;
}

export async function saveAppData(data: AppData): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
