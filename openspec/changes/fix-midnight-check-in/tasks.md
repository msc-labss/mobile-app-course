# Tasks

## 1. Date helper

- [x] 1.1 Add `msUntilNextLocalMidnight(now: Date): number` to `src/dates.ts`, building the next midnight with `new Date(y, m, d + 1)` (design.md, Decision 3); verify tests in `src/dates.test.ts` (TZ `Europe/Berlin`): 23:59:00 → 60 000; 00:00:00 → 24 h; a month rollover (2026-11-30 23:00 → 1 h); a year rollover (2026-12-31 23:30 → 30 min); the night after the autumn change (2026-10-25 00:00 → 25 h) and the night after the spring change (2027-03-28 00:00 → 23 h); and the result is always > 0
- [x] 1.2 Pin the test time zone for every test file: add `jest.global-setup.ts` setting `process.env.TZ = 'Europe/Berlin'`, reference it as `globalSetup` in the `jest` section of `package.json`, and remove the per-file `process.env.TZ` lines from `src/dates.test.ts` and `src/streaks.test.ts` (Jest gives each test file its own copy of `process.env`, so those lines had no effect on dates); verify `npm test` passes with the outer `TZ` set to `UTC` and to `America/Los_Angeles`

## 2. Screen

- [x] 2.1 In `App.tsx`, make `onToggle` read `localDateKey(new Date())` at the tap, pass it to `toggleCheckIn`, and `setToday` with it when it differs from `today` (design.md, Decision 1); verify `npx tsc --noEmit` passes and, by reading the file, that `onToggle` no longer uses the `today` state for saving
- [x] 2.2 In `App.tsx`, add a `useEffect` keyed on `today` that arms one `setTimeout` for `msUntilNextLocalMidnight(new Date())` plus a 1 s margin, sets `today` from the clock when it fires, re-arms itself if the date has not changed yet, and clears the timer in its cleanup (design.md, Decision 2); keep the existing `AppState` listener; verify `npx tsc --noEmit` passes
- [x] 2.3 Keep the screen free of rules: no date arithmetic in `App.tsx`, only calls to `src/dates.ts`; verify by reading the file

## 3. Integration checks

- [ ] 3.1 On the emulator or phone, reproduce the bug report: set the device time to 23:59, open the app with "Drink water" not done, keep it on screen, and check it off just after 00:00; verify it shows done today and that after a full restart it still shows done today (check-ins scenario "App left open across midnight")
- [ ] 3.2 With "Drink water" done today and showing "N days", keep the app on screen across midnight without touching it; verify that at 00:00 it changes to not done today and still shows "N days", and that checking it off shows "N+1 days" (streaks scenario "On screen at midnight")
- [ ] 3.3 Repeat the existing background checks (send the app to the background, move the date one day and then two days ahead, bring it back); verify the "Left open past midnight" and "Left open for two nights" scenarios still hold
- [x] 3.4 Verify no new dependency or stored-data change: `git diff -- src/storage.ts src/habits.ts` shows nothing, and `git diff -- package.json` shows only the `globalSetup` line from task 1.2 (no change to `dependencies` or `devDependencies`)
- [x] 3.5 Run `npm test` and `npx tsc --noEmit`; verify both pass

## Workflow follow-up

- Archive the change after review with `/openspec-archive-change`.
