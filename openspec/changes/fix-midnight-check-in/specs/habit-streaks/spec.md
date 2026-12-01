# Spec Delta

## MODIFIED Requirements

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
