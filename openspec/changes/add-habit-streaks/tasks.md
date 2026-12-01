# Tasks

## 1. Calendar step

- [x] 1.1 Add `previousDateKey(key: string): string` to `src/dates.ts`, stepping back one calendar day via `Date.UTC(y, m - 1, d - 1)` and `getUTC*` getters (design.md); verify tests in `src/dates.test.ts` for a plain day, a month rollover (`2026-12-01` → `2026-11-30`), a year rollover (`2027-01-01` → `2026-12-31`), a leap day (`2028-03-01` → `2028-02-29`) and a non-leap year (`2027-03-01` → `2027-02-28`)

## 2. Streak rules

- [x] 2.1 Create `src/streaks.ts` with `currentStreak(dates, todayKey)` (design.md); verify `src/streaks.test.ts` covers each spec scenario: consecutive days (3), a missed day (2), never done (0), not checked yet today (3), missed yesterday (0), and a future-dated check-in (2)
- [x] 2.2 Test checking and unchecking through the existing rule: apply `toggleCheckIn` for today to a habit done on the previous two days, and verify `currentStreak` goes 2 → 3 → 2
- [x] 2.3 Run the streak tests in a zone with daylight saving (set `TZ` to `Europe/Berlin` in `src/streaks.test.ts`); verify a streak over `2026-10-24`, `2026-10-25` and `2026-10-26` with today `2026-10-26` is 3, and one over `2027-03-27`, `2027-03-28` and `2027-03-29` is also 3
- [x] 2.4 Add `streakLabel(n)` to `src/streaks.ts`, returning `null` for 0, `"1 day"` for 1 and `"N days"` otherwise; verify tests for 0, 1, 2 and 10
- [x] 2.5 Verify `currentStreak` does not mutate its input (pass a frozen array in a test)

## 3. Screen

- [x] 3.1 In `App.tsx`, show `streakLabel(currentStreak(data.checkIns[item.id] ?? [], today))` under each habit name in a smaller grey `Text`, rendered only when not `null`; keep the row's checkbox role and tap target; verify `npx tsc --noEmit` passes
- [ ] 3.2 Pass `extraData` to the `FlatList` so rows re-render when `data.checkIns` or `today` change; verify on the phone that tapping a habit changes its streak text straight away
- [x] 3.3 Keep the screen free of rules: no date stepping, counting or pluralising in `App.tsx`, only calls to `src/`; verify by reading the file

## 4. Integration checks

- [ ] 4.1 On the emulator or phone: check off "Drink water", then set the device date one day ahead and reopen; verify it shows not done today and "1 day". Check it off; verify "2 days". Uncheck it; verify "1 day"
- [ ] 4.2 Past midnight: with "Drink water" done today, send the app to the background, move the device date to the next day, and bring the app back; verify it shows not done today and the same streak, and that checking it adds one day
- [ ] 4.3 Move the device date two days ahead of the last check-in and bring the app back; verify no streak text shows under that habit
- [x] 4.4 Verify no new dependency or stored-data change: `git diff --stat -- package.json src/storage.ts` shows nothing
- [x] 4.5 Run `npm test` and `npx tsc --noEmit`; verify both pass (lint needs ESLint, which has its own change)

## Workflow follow-up

- Archive the change after review with `/openspec-archive-change`.
