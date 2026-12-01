# Spec Delta

## MODIFIED Requirements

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
