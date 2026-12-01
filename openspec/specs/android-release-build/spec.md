# android-release-build Specification

## Purpose

Describes how a store-ready Android release of the app is built and signed on the owner's machine, and how the upload key and its passwords are kept out of the project.

## Requirements

### Requirement: The release bundle is signed with the upload key
A release build SHALL produce an Android App Bundle signed with the upload key named by `HABITS_UPLOAD_STORE_FILE` and `HABITS_UPLOAD_KEY_ALIAS`, unlocked with `HABITS_UPLOAD_STORE_PASSWORD` and `HABITS_UPLOAD_KEY_PASSWORD`. The values SHALL be read from the environment when the build runs.

#### Scenario: All four variables are set
- **GIVEN** an upload keystore outside the repository and all four `HABITS_UPLOAD_*` variables set in the terminal
- **WHEN** the release bundle is built
- **THEN** the build succeeds and produces `app-release.aab`
- **AND** the bundle's signing certificate is the upload key's certificate, with the same SHA-256 fingerprint that `keytool` shows for that key

#### Scenario: The debug key is not used
- **WHEN** the signing certificate of a release bundle is printed
- **THEN** it is not the Android debug certificate (`CN=Android Debug`)

### Requirement: A release build without the upload key fails
If any of the four `HABITS_UPLOAD_*` variables is unset or empty, or the keystore file does not exist, a release build SHALL stop with an error that names what is missing. It SHALL NOT fall back to the debug key or produce an unsigned bundle. Debug builds SHALL NOT need the variables.

#### Scenario: A variable is missing
- **GIVEN** `HABITS_UPLOAD_KEY_PASSWORD` is not set and the other three are
- **WHEN** the release bundle is built
- **THEN** the build fails before signing, the error names `HABITS_UPLOAD_KEY_PASSWORD`, and no `app-release.aab` is produced

#### Scenario: The keystore file is missing
- **GIVEN** all four variables are set but `HABITS_UPLOAD_STORE_FILE` points to a file that does not exist
- **WHEN** the release bundle is built
- **THEN** the build fails with an error naming `HABITS_UPLOAD_STORE_FILE`

#### Scenario: Debug build without the variables
- **GIVEN** none of the `HABITS_UPLOAD_*` variables is set
- **WHEN** the app is built and run for development with `npx expo run:android`
- **THEN** the debug build succeeds as before

### Requirement: Signing values stay out of the project
The upload keystore, its alias and its passwords SHALL NOT be stored in the repository or in the generated `android/` folder. The project SHALL refer to them only by the four variable names.

#### Scenario: Generated native project
- **GIVEN** the four variables are set in the terminal
- **WHEN** the native project is regenerated with `npx expo prebuild --clean`
- **THEN** the files under `android/` contain the variable names but none of their values

#### Scenario: Repository contents
- **WHEN** the files tracked by git are searched for a keystore file or for the variables' values
- **THEN** none is found

### Requirement: Each upload has a new version code
The Android version code SHALL be declared in `app.json`. It SHALL be a positive integer, and it SHALL be higher than the version code of any bundle already uploaded to Google Play. The first upload SHALL use version code 1.

#### Scenario: First release
- **WHEN** the first release bundle is built
- **THEN** its version code is 1 and its version name is `1.0.0`

#### Scenario: Next release
- **GIVEN** a bundle with version code N has been uploaded
- **WHEN** the next release bundle is prepared
- **THEN** `android.versionCode` in `app.json` is raised to at least N+1 before the build

### Requirement: The release runs without a development server
A release build SHALL include the app's JavaScript bundle and SHALL start and work on a device with no Metro server running.

#### Scenario: Release build on the emulator
- **GIVEN** a release build installed on the emulator and no Metro server running
- **WHEN** the app is opened
- **THEN** the habit list appears, and checking off a habit works and survives a restart
