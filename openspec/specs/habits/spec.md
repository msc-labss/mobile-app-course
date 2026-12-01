# habits Specification

## Purpose

Lets a person keep a list of the habits they want to track, add new ones by name, and find the list unchanged every time they open the app.

## Requirements

### Requirement: Add a habit by name
The app SHALL let the person add a habit by entering a name and confirming. The name SHALL be stored with leading and trailing whitespace removed, and the new habit SHALL appear at the end of the habit list.

#### Scenario: Add a habit
- **WHEN** the person enters "Drink water" and confirms
- **THEN** a habit named "Drink water" appears at the end of the list
- **AND** the name field is cleared

#### Scenario: Surrounding whitespace is removed
- **WHEN** the person enters "  Read 10 pages  " and confirms
- **THEN** a habit named "Read 10 pages" appears in the list

#### Scenario: Two habits may share a name
- **GIVEN** a habit named "Walk" exists
- **WHEN** the person adds another habit named "Walk"
- **THEN** the list shows two separate habits named "Walk"

### Requirement: Reject an empty habit name
The app SHALL NOT add a habit whose name is empty or contains only whitespace.

#### Scenario: Empty name
- **WHEN** the person confirms with the name field empty
- **THEN** no habit is added and the list is unchanged

#### Scenario: Whitespace-only name
- **WHEN** the person enters "   " and confirms
- **THEN** no habit is added and the list is unchanged

### Requirement: Show an empty state
When there are no habits, the app SHALL show a short message inviting the person to add their first habit instead of an empty list.

#### Scenario: First launch
- **GIVEN** the app has never saved any habits
- **WHEN** the app opens
- **THEN** it shows a message inviting the person to add a habit

### Requirement: Keep habits across restarts
Habits SHALL be saved on the device only, without any network access, and SHALL be shown in the same order after the app is closed and opened again.

#### Scenario: Habits survive a restart
- **GIVEN** the person added "Drink water" and then "Stretch"
- **WHEN** the app is fully closed and opened again
- **THEN** the list shows "Drink water" followed by "Stretch"

#### Scenario: Unreadable saved data
- **GIVEN** the saved data on the device cannot be read
- **WHEN** the app opens
- **THEN** the app opens without crashing and shows the empty state
