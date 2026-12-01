# Proposal

## Why

The app is still Expo's blank template: it shows a placeholder line and tracks nothing. The smallest useful habit tracker lets a person name a habit, mark it done for today, and find both still there after closing the app. This change delivers that first loop and sets up the data and test foundation later features (streaks, history) build on.

## What Changes

- Replace the template screen in `App.tsx` with a single habit screen: a text field and button to add a habit, and a list of habits each with a "done today" check.
- A person can add a habit by name. Names are trimmed; an empty or whitespace-only name is rejected.
- A person can check a habit off for today, and uncheck it if they tapped by mistake.
- "Today" is the phone's local calendar date. On a new day every habit shows as not done until checked again; earlier check-ins are kept (not shown yet) so future streak features have the data.
- Habits and check-ins are saved on the phone and restored when the app starts. Nothing leaves the device.
- Add two dependencies, approved by the user: `@react-native-async-storage/async-storage` (saving) and `jest-expo` with Jest (tests). Both are added with `npx expo install`.
- Add an `npm test` script.

Out of scope: editing, renaming, deleting, or reordering habits; streaks and history views; reminders; navigation or extra screens; sync or backup.

## Capabilities

### New Capabilities
- `habits`: The person's list of habits — adding a habit, the naming rules, and keeping the list across app restarts.
- `habit-check-ins`: Marking a habit done (or not done) for a calendar day, what counts as "today", and keeping check-ins across app restarts.

### Modified Capabilities
<!-- None: there are no existing specs. -->

## Impact

- **Code**: `App.tsx` is rewritten as the habit screen. New plain TypeScript modules under `src/` hold the habit and date rules and the storage layer, with Jest tests beside them.
- **Dependencies**: `@react-native-async-storage/async-storage` (runtime, has native code — needs a rebuild with `npx expo run:android`), `jest-expo` and `jest` (dev only).
- **Config**: `package.json` gains a `test` script and a `jest` block (`preset: "jest-expo"`).
- **Data**: A single local storage key holds the app data, with a version number so later changes can migrate it.
- **No network, no accounts, no navigation**, in line with the project context.
