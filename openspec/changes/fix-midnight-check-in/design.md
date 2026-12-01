# Design

## Context

`App.tsx` holds `today` in state. It is set once with `localDateKey(new Date())` on mount and refreshed only by an `AppState` listener when the app becomes `active`. `onToggle` passes that stored `today` to `toggleCheckIn`, so a tap after midnight on a screen that stayed active is saved under the old date (see proposal.md - Why). Date math lives in `src/dates.ts` and is tested under `TZ=Europe/Berlin`. `toggleCheckIn`, `currentStreak` and storage already take a date key and need no change.

## Goals / Non-Goals

**Goals:**
- The date a tap is saved under comes from the clock at the moment of the tap, not from screen state.
- A screen left in the foreground re-renders for the new date at local midnight.
- Keep the date rule in `src/dates.ts` with tests, and keep `App.tsx` to wiring.

**Non-Goals:**
- Reacting immediately when the person changes the device clock or time zone while the app is open. The next tap, the next midnight timer or the next return to the foreground picks it up.
- Changing the stored data, streak rules or the existing foreground listener.

## Decisions

### 1. Read the clock in `onToggle`
`onToggle` computes `localDateKey(new Date())` itself and passes that to `toggleCheckIn`. If it differs from the `today` state, it also calls `setToday` with it, so the row re-renders as done for the new date in the same tap.

*Alternative:* rely only on the midnight timer to keep `today` fresh. Rejected: a timer can fire late (JS thread busy, device dozing), and any gap means a wrong-date save, which is the bug itself. Reading the clock at the tap makes saving correct whatever the timers do.

### 2. A one-shot timer to the next local midnight
A `useEffect` keyed on `today` sets a `setTimeout` for `msUntilNextLocalMidnight(new Date())`. When it fires, it sets `today` to `localDateKey(new Date())`. The changed `today` re-runs the effect, which arms the next timer. The cleanup clears the timer. If the timer fires early and the date has not changed yet, `setToday` with the same value does not re-run the effect, so the callback re-arms the timer itself in that case.

*Alternative:* poll every 30-60 s with `setInterval`. Simpler, and it also notices a manual clock change, but it wakes the app about 1,500 times a day to change something once. One timer per day is enough, since Decision 1 already keeps saving correct.

### 3. `msUntilNextLocalMidnight(now: Date): number` in `src/dates.ts`
Builds the next midnight with the local constructor `new Date(y, m, d + 1)`, which rolls months and years over and follows the zone's daylight-saving rules, and returns its difference from `now` (always > 0). On a daylight-saving day the wait is the real elapsed time (23 h or 25 h of wall clock), not a fixed 24 h. Where a zone skips 00:00 itself, the constructor moves forward to the first valid time, which is still the new date. A small safety margin (e.g. +1 s) is added in `App.tsx`, not in the helper, so the helper stays exact and testable.

### 4. Leave the `AppState` listener as it is
It still covers returning from the background, where timers may have been paused or delayed by Android.

## Risks / Trade-offs

- [The screen shows yesterday's state for an instant at midnight, and a tap in that moment checks the new date, not what was shown] → Accepted: the spec says the tap uses the date at the moment of the tap, and Decision 1 updates the row in that same render.
- [Android may delay timers while the app is backgrounded or the screen is off] → The foreground listener and Decision 1 cover it, and the timer only affects what is shown.
- [A manual clock or time-zone change while the app stays open is not reflected until the next tap, midnight timer or foreground return] → Out of scope (Non-Goals). Saving stays correct because of Decision 1.
- [Timer leaks on unmount or a double timer after a re-render] → One timer per effect run, cleared in its cleanup.
