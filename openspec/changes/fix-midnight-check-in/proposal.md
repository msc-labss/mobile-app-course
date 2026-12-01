# Proposal

## Why

With the app open on screen at 23:59, a tap on "Drink water" at 00:00 was saved for the previous date. When the person came back, the habit showed not done today and "1 day". The app works out "today" only when it starts or returns to the foreground, so a screen left open across midnight keeps using yesterday's date. This breaks "Today is the device's local calendar date" in `habit-check-ins`. The `habit-streaks` spec only talks about returning to the foreground, so it allowed this gap.

## What Changes

- A tap on a habit is saved under the local calendar date at the moment of the tap, even if the app has been open since an earlier date.
- While the app is in the foreground, the screen rolls over to the new date at local midnight: done marks clear and streaks are shown as of the new date, with no tap or restart needed.
- The existing roll-over when the app returns to the foreground on a later date stays as it is.
- No change to stored data, streak rules or dependencies.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `habit-check-ins`: "Today is the device's local calendar date" now says a check is recorded under the date at the moment of the tap, and adds a scenario for the app left open across midnight.
- `habit-streaks`: "The streak follows the date while the app is open" now covers the date changing while the app is in the foreground, not only when it returns to the foreground.

## Impact

- `App.tsx`: how `today` is kept current, and which date `onToggle` uses.
- `src/dates.ts`: a small, tested helper for the time left until the next local midnight.
- Tests in `src/dates.test.ts`. No new dependency, and no change to `src/storage.ts` or the saved data format.
