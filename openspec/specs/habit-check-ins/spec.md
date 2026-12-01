# habit-check-ins Specification

## Purpose

Records which habits the person completed on which calendar day, so they can check a habit off for today and see that state again after reopening the app.

## Requirements

### Requirement: Check a habit off for today
Each habit in the list SHALL show whether it is done today. Tapping a habit that is not done today SHALL mark it done for today.

#### Scenario: Check off a habit
- **GIVEN** the habit "Drink water" is not done today
- **WHEN** the person taps it
- **THEN** "Drink water" shows as done today

#### Scenario: Other habits are unaffected
- **GIVEN** habits "Drink water" and "Stretch" are both not done today
- **WHEN** the person checks off "Drink water"
- **THEN** "Stretch" still shows as not done today

### Requirement: Undo today's check
Tapping a habit that is already done today SHALL mark it not done for today, so a mistaken tap can be undone.

#### Scenario: Uncheck a habit
- **GIVEN** the habit "Drink water" is done today
- **WHEN** the person taps it
- **THEN** "Drink water" shows as not done today

### Requirement: Today is the device's local calendar date
"Today" SHALL be the current calendar date in the phone's local time zone. A check made on one date SHALL NOT count as done on any other date. A tap SHALL be recorded under the local calendar date at the moment of the tap, even if the app has been open since an earlier date.

#### Scenario: A new day starts unchecked
- **GIVEN** "Drink water" was checked off on 2026-11-30
- **WHEN** the app is opened on 2026-12-01
- **THEN** "Drink water" shows as not done today

#### Scenario: Late-night check counts for that evening's date
- **GIVEN** the phone's local time is 23:59 on 2026-11-30
- **WHEN** the person checks off "Drink water"
- **THEN** the check is recorded for 2026-11-30

#### Scenario: Just-after-midnight check counts for the new date
- **GIVEN** the phone's local time is 00:30 on 2026-12-01
- **WHEN** the person checks off "Drink water"
- **THEN** the check is recorded for 2026-12-01

#### Scenario: App left open across midnight
- **GIVEN** the app was opened at 23:59 on 2026-11-30 and stays in the foreground
- **AND** "Drink water" is not done on 2026-11-30 or 2026-12-01
- **WHEN** the person checks off "Drink water" at 00:00 on 2026-12-01
- **THEN** the check is recorded for 2026-12-01 and not for 2026-11-30
- **AND** "Drink water" shows as done today

### Requirement: Keep check-ins across restarts
Check-ins SHALL be saved on the device only, without any network access, and SHALL be restored when the app opens. Check-ins from earlier dates SHALL be kept even though they are not shown.

#### Scenario: Today's check survives a restart
- **GIVEN** "Drink water" is checked off today
- **WHEN** the app is fully closed and opened again on the same date
- **THEN** "Drink water" shows as done today

#### Scenario: Earlier check-ins are kept
- **GIVEN** "Drink water" was checked off on 2026-11-30
- **WHEN** the app is used on 2026-12-01 and the person checks it off again
- **THEN** the saved data holds check-ins for both 2026-11-30 and 2026-12-01
