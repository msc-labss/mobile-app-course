# Design

## Context

The app is Expo's `blank-typescript` template: `index.ts` registers `App.tsx`, which renders one placeholder `Text`. There is no `src/` folder, no test setup, and no storage. Expo SDK 58, React Native 0.88, TypeScript strict. Neither AsyncStorage nor Jest is installed yet. Project rules: one screen, no Expo Router, offline only, and date/habit rules live in plain TypeScript with tests rather than in the screen. Requirements are in `specs/habits/spec.md` and `specs/habit-check-ins/spec.md`.

## Goals / Non-Goals

**Goals:**
- Every rule in the specs (name trimming, empty-name rejection, toggling, "today" as local date, keeping old check-ins, recovering from bad data) is testable with Jest without rendering React Native.
- A stored data format that later changes (streaks, delete, rename) can extend and migrate.

**Non-Goals:**
- Component or end-to-end tests. The screen stays thin and is verified by hand on Android; adding a UI testing library would be a third dependency, which was not approved.
- A state management library or context. One screen with `useState` is enough.

## Decisions

### Module layout
```
src/
  dates.ts            localDateKey(date) -> "YYYY-MM-DD"
  habits.ts           types + pure rules: addHabit, toggleCheckIn, isDoneOn
  storage.ts          loadAppData / saveAppData (AsyncStorage + parsing)
  *.test.ts           Jest tests beside each module
App.tsx               the screen: loads data, renders list, calls the rules, saves
```
Pure functions take the current state and return a new one; they never read the clock or storage. The screen passes in `new Date()` and an id. This keeps the rules testable and the screen free of logic. *Alternative:* a custom hook owning state and saving — reasonable later, but one more layer than one screen needs.

### Data model (stored under one key, `habits:data`)
```ts
type AppData = {
  version: 1;
  habits: { id: string; name: string; createdAt: string /* ISO */ }[];
  checkIns: Record<string /* habitId */, string[] /* "YYYY-MM-DD", sorted */>;
};
```
- Array order of `habits` is display order (spec: same order after restart).
- Check-ins are dates per habit, never cleared by date rollover — that keeps history for streaks. Unchecking today removes only today's date.
- `version` lets a later change migrate. *Alternative:* one AsyncStorage key per habit — more writes and no atomic save; rejected for a list this small.

### "Today" is a local date string
`localDateKey` builds `YYYY-MM-DD` from `getFullYear/getMonth/getDate`, not `toISOString()` (which is UTC: in Istanbul, three hours ahead, a check at 00:30 would land on the day before). Comparing strings avoids time-zone math entirely. The screen recomputes today when the app returns to the foreground (`AppState` → `active`), so a screen left open past midnight shows the new day unchecked.

### Habit ids without a new dependency
`Date.now().toString(36) + Math.random().toString(36).slice(2, 8)`, generated in the screen and passed to `addHabit`. Ids only need to be unique on one phone. *Alternative:* `expo-crypto`'s `randomUUID` — cleaner, but another dependency that was not approved.

### Saving
- On startup the screen shows nothing interactive until `loadAppData` resolves, so a tap cannot write over data that has not loaded yet.
- After every change the whole `AppData` is written with `saveAppData`. Writes are chained on one promise so they land in order.
- `loadAppData` parses and checks the shape (version 1, arrays/objects of the right types). Missing key → empty data. Bad JSON or wrong shape → the raw string is copied to `habits:data:corrupt` and empty data is returned (spec: opens, shows empty state).

### Dependencies
- `@react-native-async-storage/async-storage` via `npx expo install` so the SDK 58-compatible version is chosen. Its API may differ from older versions; check the installed version's README and Expo's SDK 58 docs before writing `storage.ts`.
- `jest-expo` and `jest` via `npx expo install -- --save-dev`, with `"jest": { "preset": "jest-expo" }` in `package.json` and `"test": "jest"`. Storage tests use the Jest mock that ships with AsyncStorage (path per its docs).

## Risks / Trade-offs

- [AsyncStorage has native code, so Expo Go may not match the build] → Rebuild with `npx expo run:android` after installing; called out in tasks.
- [Corrupt data is replaced with an empty list on the next save] → The raw value is kept under `habits:data:corrupt` first, so it can be recovered by hand.
- [The whole data blob is rewritten on each tap] → Fine for tens of habits with years of dates (a few KB). Revisit if history grows large.
- [Changing the phone's time zone can move "today"] → Accepted; check-ins stay on the date they were recorded under.
- [No UI tests] → The screen holds no rules; manual checklist in tasks covers the spec scenarios on a device.

## Migration Plan

No existing data, so nothing to migrate. Rollback is reverting the commit; the stored key is ignored by older builds.
