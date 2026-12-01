# Proposal

## Why

The app is ready for a first release on Google Play, but there is no way to build one. A release build today is signed with the debug key (`android/app/build.gradle`, `release { signingConfig signingConfigs.debug }`), and Play rejects debug-signed uploads. The build has to happen on this machine, not in the cloud. The upload key and its passwords have to stay with the owner: they must not be in the repository, in the generated `android/` folder, or in the agent's conversation.

## What Changes

- A release Android App Bundle (`.aab`) can be built on this machine and signed with the owner's upload key. Play App Signing re-signs it with Google's app signing key.
- The build reads the upload key's location, alias and passwords at build time from four environment variables: `HABITS_UPLOAD_STORE_FILE`, `HABITS_UPLOAD_KEY_ALIAS`, `HABITS_UPLOAD_STORE_PASSWORD` and `HABITS_UPLOAD_KEY_PASSWORD`. Only the variable names are written in the project. The values never are, not even in the generated `android/` folder.
- If any of the four is missing, the release build stops with an error that names the missing variables. It never signs with the debug key again. Debug builds (`npx expo run:android`) keep working without the variables.
- `android/` stays generated (Continuous Native Generation). The signing setup is added by a config plugin in the repository, so `npx expo prebuild --clean` keeps it.
- The Android `versionCode` is declared in `app.json`, starting at 1, and raised by hand before each upload.
- The owner creates the upload key and runs the signed bundle build and the certificate check in their own terminal. The agent does the rest and never sees the values.
- This deliberately departs from `AGENTS.md`, which says to build and sign with EAS in the cloud. EAS Build and EAS Submit are not used.
- Out of scope: the Play Console listing, the data safety form, screenshots, the upload itself, R8 minification and resource shrinking (both stay off), and iOS.

## Capabilities

### New Capabilities

- `android-release-build`: how a store-ready Android release is produced. This covers signing with the upload key from the environment, refusing to build without it, keeping signing values out of the project, and the version code for each upload.

### Modified Capabilities

None. The app's behavior on the phone does not change.

## Impact

- New config plugin file in the repository (for example, `plugins/withReleaseSigning.js`), registered under `plugins` in `app.json`.
- `app.json`: `plugins` entry and `android.versionCode`.
- Generated `android/app/build.gradle` (after prebuild): a `release` signing config that reads the environment variables, and a check that stops release tasks when they are missing.
- `README.md`: a short section on creating the upload key, setting the variables and building the bundle.
- No new dependency: the plugin uses `expo/config-plugins`, which `expo` already provides. No change to `src/`, stored data or tests of app rules.
- The owner's machine: a keystore file outside the repository and four environment variables set only in the owner's terminal session.
