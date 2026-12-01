# Design

## Context

Check-ins are stored as `checkIns[habitId]`: sorted `YYYY-MM-DD` strings made by `localDateKey` in `src/dates.ts`. Old dates are never cleared. `App.tsx` keeps `today` as a date key in state, re-reads it when `AppState` becomes `active`, and renders each row with `isDoneOn(data, id, today)`. The rules live as pure functions in `src/` with Jest tests beside them. `src/dates.test.ts` pins `TZ` to `Europe/Istanbul`, a zone with no daylight saving. See proposal.md for why, and `specs/habit-streaks/spec.md` for the rules.

## Goals / Non-Goals

**Goals:**
- Every streak rule in the spec is tested with Jest on plain data, without rendering React Native.
- Streak math works on date keys only and never on clock time, so time zones and daylight saving cannot change the answer.

**Non-Goals:**
- Caching or storing streaks. They are computed on each render from data already in memory.
- Any change to `AppData`, its `version`, or `storage.ts`.

## Decisions

### Step back one calendar day on the date key itself
`previousDateKey("2026-12-01") -> "2026-11-30"`, in `src/dates.ts`. Split the key into year, month and day, build `new Date(Date.UTC(y, m - 1, d - 1))`, and format it with the `getUTC*` getters. `Date.UTC` rolls day 0 into the previous month and year (`03-01` → `02-28` or `02-29`, `01-01` → the previous year's `12-31`), and UTC has no daylight saving, so the result is a pure calendar step whatever the phone's zone.
*Alternatives:* subtracting `86_400_000` ms from a local `Date` breaks on the 23- and 25-hour days around a DST change. Building a local `Date` at noon and calling `setDate(d - 1)` also works, but it depends on the phone's zone for no benefit.

### `currentStreak` as a pure function
In a new `src/streaks.ts`: `currentStreak(dates: readonly string[], todayKey: string): number`.
```
done = Set(dates)
day  = done.has(today) ? today : previousDateKey(today)
n    = 0
while done.has(day): n++, day = previousDateKey(day)
return n
```
- Counting starts at today or yesterday, which gives "alive until today is over" and "uncheck goes back to the count up to yesterday" with no special case.
- Dates after today are never visited, so they neither count nor end the streak.
- It takes the date list and today's key rather than `AppData` and a `Date`, matching how `isDoneOn` takes a key: the screen supplies `today`, and the function never reads the clock.
- Cost is one set build plus one step per streak day, which is fine for years of history.
*Alternative:* walking the sorted array backwards from its end. That avoids the set, but it needs to skip future dates and compare neighbours with the same day-step anyway. The set is simpler and doesn't rely on the stored order.

### Label text is a rule too
`streakLabel(n: number): string | null` in `src/streaks.ts` returns `null` for 0, `"1 day"` for 1 and `` `${n} days` `` otherwise. Keeping it out of the screen means the hide-0 and singular rules are tested, not checked by hand.

### Screen
In `renderItem`, the name `Text` is wrapped in a `View` (column, `flexShrink: 1`) with a second, smaller grey `Text` under it, rendered only when `streakLabel(...)` is not `null`. The streak is computed from `data.checkIns[item.id] ?? []` and `today`. The row's checkbox role and its tap target stay the same, and screen readers read the streak text as part of the row. Pass `extraData` to the `FlatList` that changes when `data.checkIns` or `today` change, so rows re-render when only those change. Today, toggling replaces `checkIns` but leaves `habits` (the list's `data`) the same.

## Risks / Trade-offs

- [The phone's time zone changes, for example on travel] → A check-in keeps the date it was recorded under, as `habit-check-ins` already accepts. A streak may gain or lose a day at the boundary. Accepted.
- [The phone's clock is set back after checking ahead] → Future-dated check-ins are ignored, not deleted. If the clock is corrected, they count again on their date. Accepted.
- [DST is not exercised by the existing Istanbul test zone] → The streak tests set `TZ` to a zone with DST (`Europe/Berlin`, which changes on 2026-10-25) and also check month and year rollovers and a leap day.
- [Rows don't re-render when only `checkIns` or `today` changes] → `extraData` as above, plus a manual check on the phone for tap and past-midnight updates.

## Migration Plan

No data changes, so nothing to migrate. Rollback is reverting the commit.
