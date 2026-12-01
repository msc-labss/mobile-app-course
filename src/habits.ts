export type Habit = {
  id: string;
  name: string;
  /** ISO timestamp of when the habit was added. */
  createdAt: string;
};

export type AppData = {
  version: 1;
  /** Array order is display order. */
  habits: Habit[];
  /** Per habit id: the `YYYY-MM-DD` dates it was done on, sorted ascending. */
  checkIns: Record<string, string[]>;
};

export function emptyAppData(): AppData {
  return { version: 1, habits: [], checkIns: {} };
}

/**
 * Appends a habit named `name` (trimmed). Returns `data` itself, unchanged,
 * when the trimmed name is empty.
 */
export function addHabit(data: AppData, name: string, id: string, now: Date): AppData {
  const trimmed = name.trim();
  if (trimmed === '') return data;
  return {
    ...data,
    habits: [...data.habits, { id, name: trimmed, createdAt: now.toISOString() }],
  };
}

export function isDoneOn(data: AppData, habitId: string, dateKey: string): boolean {
  return data.checkIns[habitId]?.includes(dateKey) ?? false;
}

/**
 * Marks `habitId` done on `dateKey`, or not done if it already was.
 * Only that habit's entry for that date changes.
 */
export function toggleCheckIn(data: AppData, habitId: string, dateKey: string): AppData {
  const dates = data.checkIns[habitId] ?? [];
  const next = dates.includes(dateKey)
    ? dates.filter((d) => d !== dateKey)
    : [...dates, dateKey].sort();
  return { ...data, checkIns: { ...data.checkIns, [habitId]: next } };
}
