# Tasks

## 1. Test setup

- [x] 1.1 Install `jest-expo` and `jest` with `npx expo install jest-expo jest -- --save-dev`; add `"test": "jest"` to `scripts` and `"jest": { "preset": "jest-expo" }` to `package.json`; verify `npm test -- --passWithNoTests` exits 0
- [x] 1.2 Add a throwaway `src/smoke.test.ts` (`expect(1).toBe(1)`), verify `npm test` runs and passes it, then delete it

## 2. Dates

- [x] 2.1 Create `src/dates.ts` with `localDateKey(date: Date): string` returning local `YYYY-MM-DD` (zero-padded, built from `getFullYear/getMonth/getDate`, not `toISOString`); verify `src/dates.test.ts` passes, covering a single-digit month/day, a 23:59 local time staying on the same date (spec: late-night check), and a 00:30 local time staying on the new date (spec: just-after-midnight check)

## 3. Habit rules

- [x] 3.1 Create `src/habits.ts` with the `AppData` / `Habit` types from design.md and `emptyAppData()`; verify `npx tsc --noEmit` passes
- [x] 3.2 Add `addHabit(data, name, id, now)`: trims the name, returns `data` unchanged for an empty or whitespace-only name, otherwise appends the habit at the end; verify tests in `src/habits.test.ts` for add, trim, empty, whitespace-only, duplicate names, and order
- [x] 3.3 Add `isDoneOn(data, habitId, dateKey)` and `toggleCheckIn(data, habitId, dateKey)` (adds the date if missing, keeping dates sorted; removes only that date if present; never touches other habits or dates); verify tests for check, uncheck, other habits unaffected, a new date reading as not done, and earlier dates kept after checking a new date
- [x] 3.4 Verify the rule functions never mutate their input (test with a frozen or deep-copied input) so React state updates stay correct

## 4. Storage

- [x] 4.1 Install AsyncStorage with `npx expo install @react-native-async-storage/async-storage`; read the installed version's README and the Expo SDK 58 AsyncStorage docs for its current API and Jest mock path; verify it appears in `package.json` dependencies
- [x] 4.2 Configure the AsyncStorage Jest mock (per its docs, e.g. a `jest.setup.ts` or `__mocks__` file referenced from the `jest` block); verify `npm test` still passes
- [x] 4.3 Create `src/storage.ts` with `loadAppData()` and `saveAppData(data)` using the key `habits:data`, and a pure `parseAppData(raw)` that validates the version-1 shape; verify `src/storage.test.ts` covers: missing key → empty data, save then load round-trips habits in order and check-ins, bad JSON → empty data, wrong shape → empty data
- [x] 4.4 On bad JSON or wrong shape, copy the raw string to `habits:data:corrupt` before returning empty data; verify a test reads the backup key and finds the original string

## 5. Screen

- [x] 5.1 Rewrite `App.tsx`: load data on mount and show a loading view until it resolves; then render a text input + "Add" button and the habit list; verify `npx tsc --noEmit` passes and the app opens on Android
- [x] 5.2 Wire adding: call `addHabit` with a generated id (design.md) and `new Date()`, clear the input after a successful add, save after the change (writes chained in order); show the empty-state message when there are no habits; verify on device: adding works, blank names are ignored, the empty state shows on first launch
- [x] 5.3 Wire checking: each row shows done/not done for `localDateKey(new Date())`; tapping calls `toggleCheckIn` and saves; recompute today when `AppState` becomes `active`; verify on device that tapping checks and a second tap unchecks
- [x] 5.4 Keep the screen free of rules: no trimming, date formatting, or check-in logic in `App.tsx` beyond calling `src/` functions; verify by reading the file

## 6. Integration checks

- [x] 6.1 Rebuild the native app (`npx expo run:android`), since AsyncStorage adds native code; verify it launches without a native module error
- [x] 6.2 On the emulator or phone: add "Drink water" and "Stretch", check off "Drink water", fully close the app, reopen; verify both habits show in order and only "Drink water" is done
- [x] 6.3 Change the device date to the next day and reopen; verify both habits show as not done (earlier check-in kept, per the storage test)
- [x] 6.4 Verify no network use: no `fetch`/HTTP code was added (`git grep -nE "fetch\(|axios|XMLHttpRequest" -- src App.tsx` finds nothing)
- [x] 6.5 Run `npm test` and `npx tsc --noEmit`; verify both pass (lint needs ESLint, not approved here)
- [x] 6.6 Add the `npm test` command to the README's "Run it" section; verify it runs as written

## Workflow follow-up

- Archive the change after review with `/openspec-archive-change`.
