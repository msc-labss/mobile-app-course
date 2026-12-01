# habit-streaks Specification

## Purpose

Shows each habit's current streak, the number of local calendar days in a row it was done, so the person can see how long they have kept it going.

## Requirements

### Requirement: A streak counts consecutive done days
A habit's streak SHALL be the number of consecutive local calendar dates, ending at its most recent counted day, on which the habit was done. Every habit is daily: any date without a check-in SHALL end the streak, with no rest days or freezes.

#### Scenario: Consecutive days
- **GIVEN** today is 2026-12-01
- **AND** "Drink water" was done on 2026-11-29, 2026-11-30 and 2026-12-01
- **WHEN** the habit list is shown
- **THEN** the streak of "Drink water" is 3

#### Scenario: A missed day ends the streak
- **GIVEN** today is 2026-12-01
- **AND** "Drink water" was done on 2026-11-27, 2026-11-28, 2026-11-30 and 2026-12-01, but not on 2026-11-29
- **WHEN** the habit list is shown
- **THEN** the streak of "Drink water" is 2

#### Scenario: Never done
- **GIVEN** "Drink water" has no check-ins
- **WHEN** the habit list is shown
- **THEN** the streak of "Drink water" is 0

### Requirement: A streak stays alive until today is over
If a habit is done today, its streak SHALL count back from today. If it is not done today, its streak SHALL count back from yesterday. A streak SHALL be 0 only when the habit was done neither today nor yesterday.

#### Scenario: Not checked yet today
- **GIVEN** today is 2026-12-01
- **AND** "Drink water" was done on 2026-11-28, 2026-11-29 and 2026-11-30, but not yet on 2026-12-01
- **WHEN** the habit list is shown
- **THEN** the streak of "Drink water" is 3

#### Scenario: Missed yesterday
- **GIVEN** today is 2026-12-01
- **AND** "Drink water" was done on 2026-11-28 and 2026-11-29, but not on 2026-11-30 or 2026-12-01
- **WHEN** the habit list is shown
- **THEN** the streak of "Drink water" is 0

### Requirement: Checking and unchecking today updates the streak
Checking a habit off for today SHALL add today to its streak. Unchecking it SHALL take the streak back to the count up to yesterday. The shown streak SHALL change as soon as the habit is tapped.

#### Scenario: Check off today
- **GIVEN** today is 2026-12-01
- **AND** "Drink water" was done on 2026-11-29 and 2026-11-30 and shows a streak of 2
- **WHEN** the person checks off "Drink water"
- **THEN** it immediately shows a streak of 3

#### Scenario: Uncheck today
- **GIVEN** today is 2026-12-01
- **AND** "Drink water" was done on 2026-11-29, 2026-11-30 and 2026-12-01 and shows a streak of 3
- **WHEN** the person unchecks "Drink water"
- **THEN** it immediately shows a streak of 2

### Requirement: Days are local calendar dates
Streak days SHALL be calendar dates in the phone's local time zone, the same dates check-ins are recorded under. Consecutive means one calendar date after another, not 24 hours apart, so a daylight-saving change SHALL NOT skip or repeat a date.

#### Scenario: Late night then just after midnight
- **GIVEN** "Drink water" was first checked off at 23:59 on 2026-11-30
- **WHEN** the person checks it off again at 00:30 on 2026-12-01
- **THEN** the streak of "Drink water" is 2

#### Scenario: Across a daylight-saving change
- **GIVEN** the phone's time zone moves its clocks on 2026-10-25
- **AND** "Drink water" was done on 2026-10-24, 2026-10-25 and 2026-10-26
- **WHEN** the habit list is shown on 2026-10-26
- **THEN** the streak of "Drink water" is 3

### Requirement: Check-ins after today do not count
Check-ins dated after today, for example made while the phone's clock was set ahead, SHALL NOT count toward the streak and SHALL NOT end it.

#### Scenario: A future-dated check-in
- **GIVEN** today is 2026-12-01
- **AND** "Drink water" was done on 2026-11-30, 2026-12-01 and 2026-12-05
- **WHEN** the habit list is shown
- **THEN** the streak of "Drink water" is 2

### Requirement: Show the current streak under the habit name
Each habit with a streak of 1 or more SHALL show it under its name as "1 day" for 1 and "N days" for any larger N. A streak of 0 SHALL NOT be shown. Only the current streak is shown, not the longest one.

#### Scenario: One day
- **GIVEN** "Drink water" has a streak of 1
- **WHEN** the habit list is shown
- **THEN** "1 day" appears under "Drink water"

#### Scenario: Several days
- **GIVEN** "Drink water" has a streak of 5
- **WHEN** the habit list is shown
- **THEN** "5 days" appears under "Drink water"

#### Scenario: No streak
- **GIVEN** "Drink water" has a streak of 0
- **WHEN** the habit list is shown
- **THEN** no streak text appears under "Drink water"

### Requirement: The streak follows the date while the app is open
When the local date changes, whether the app is in the foreground at midnight or returns to the foreground on a later date, each habit's done state and streak SHALL be shown as of the new date, by the same rules, without a tap or a restart.

#### Scenario: Left open past midnight
- **GIVEN** at 23:50 on 2026-11-30 "Drink water" was done on 2026-11-29 and 2026-11-30 and shows "2 days"
- **AND** the app is left open in the background past midnight
- **WHEN** the person brings the app back to the foreground at 00:10 on 2026-12-01
- **THEN** "Drink water" shows as not done today and still shows "2 days"
- **WHEN** the person checks it off
- **THEN** it shows "3 days"

#### Scenario: Left open for two nights
- **GIVEN** "Drink water" was last done on 2026-11-30 and shows "1 day"
- **WHEN** the app is brought back to the foreground on 2026-12-02
- **THEN** no streak text appears under "Drink water"

#### Scenario: On screen at midnight
- **GIVEN** at 23:59 on 2026-11-30 "Drink water" was done on 2026-11-29 and 2026-11-30, shows as done today and shows "2 days"
- **AND** the app stays in the foreground
- **WHEN** the local time reaches 00:00 on 2026-12-01
- **THEN** "Drink water" shows as not done today and still shows "2 days", without a tap
- **WHEN** the person checks it off
- **THEN** it shows as done today and shows "3 days"
