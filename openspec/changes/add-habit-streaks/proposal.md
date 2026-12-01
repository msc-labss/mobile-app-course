# Proposal

## Why

The app records a check-in for every day a habit is done and keeps the earlier ones, but it only shows today. A person cannot see how long they have kept a habit going, which is the main reason to come back each day. That history is already saved, so a streak can be shown without changing what is stored.

## What Changes

- Each habit in the list shows its current streak, the number of local calendar days in a row it was done, as "1 day" or "N days" under its name. A streak of 0 is not shown.
- A streak stays alive until today is over. If the habit is done today, the count runs back from today. If not, it runs back from yesterday, so an unchecked morning does not reset it.
- Unchecking today takes the streak back to the count up to yesterday.
- Days are local calendar dates, the same "today" as check-ins. The day before a date is worked out with calendar math, not by subtracting 24 hours, so daylight-saving changes neither skip nor repeat a date.
- Every habit is daily. There are no rest days, weekly targets or streak freezes.
- Only the current streak is shown. The longest-ever streak is not.
- Check-ins dated after today, for example from a phone clock that was set forward, do not count.
- The streak updates as soon as the habit is tapped, and again when the app comes back to the foreground on a new date.

Out of scope: longest or best streak, history or calendar views, non-daily schedules, rest days or freezes, reminders, and any change to how check-ins are stored.

## Capabilities

### New Capabilities
- `habit-streaks`: How many local calendar days in a row a habit has been done, when a streak counts as still alive, and how it is shown in the habit list.

### Modified Capabilities
<!-- None: check-in recording and "today" in `habit-check-ins` are unchanged; streaks only read them. -->

## Impact

- **Code**: a new pure function in plain TypeScript under `src/` that counts the streak from a habit's check-ins and today's date key, with Jest tests. `App.tsx` shows the streak under each habit name.
- **Data**: no change to the stored format or its version. The streak is computed and never saved.
- **Dependencies**: none.
- **No network, no navigation**, in line with the project context.
