# Tasks

Tasks marked **(owner)** are done by the owner in their own terminal. The agent stops at each one, says what to run and what output to report, and never asks for or handles a value of a `HABITS_UPLOAD_*` variable. The SHA-256 fingerprint is public and may be shared.

## 1. Config plugin

- [x] 1.1 Read the Expo SDK 58 docs for config plugins and `withAppBuildGradle` (`https://docs.expo.dev/versions/v58.0.0/` and the pages linked from `https://docs.expo.dev/llms.txt`), and record in this task's note the import path to use; verify the import resolves with `node -e "require('expo/config-plugins')"` (or the path the docs give) without installing anything
  - Note: import from `expo/config-plugins` (the docs: it re-exports `@expo/config-plugins` from `expo`, so versions match; installed 58.0.14). The docs page lists `withAppBuildGradle` without a code example; the installed type declarations give the callback `config.modResults = { path, language: 'groovy' | 'kt', contents }`, and the callback returns `config`. Plugins load with Node untranspiled; the loader uses `module.exports.default` when present. Resolution checked via `npx expo config --type prebuild`, which loads the plugin and its import (`node -e` was not permitted in the agent's session).
- [x] 1.2 Add `plugins/withReleaseSigning.js` with a pure `addReleaseSigning(contents)` that adds the env-reading `release` signing config, switches the `release` build type to it, adds the `taskGraph.whenReady` check, and throws when its anchors are missing (design.md, Decisions 1 and 2); export the plugin as default and the function by name; verify `node -e "require('./plugins/withReleaseSigning')"` loads
- [x] 1.3 Add `plugins/withReleaseSigning.test.js`, using as input the `signingConfigs` and `buildTypes` blocks of the current generated `android/app/build.gradle`; cover: the output has a `release` signing config that reads all four `HABITS_UPLOAD_*` names via `System.getenv`; the release build type no longer uses `signingConfigs.debug` and the debug build type still does; running it twice gives the same text; input without the anchors throws; the output has no string literal other than the template's debug values. Verify `npm test` passes
- [x] 1.4 Register the plugin in `app.json` (`"plugins": ["./plugins/withReleaseSigning"]`) and set `expo.android.versionCode` to `1` (design.md, Decision 5); verify `npx expo config --type prebuild` shows both
- [x] 1.5 Add `*.keystore` to `.gitignore` next to `*.jks`; verify `git check-ignore -v x.keystore` matches it

## 2. Generated project and the missing-key check

- [x] 2.1 Make sure no `HABITS_UPLOAD_*` variable is set in the agent's shell (check names only, with `env | cut -d= -f1 | grep '^HABITS_UPLOAD_'` showing nothing), then run `npx expo prebuild --platform android --clean`; verify by reading `android/app/build.gradle` that the release signing config reads `System.getenv`, the release build type uses it, `versionCode 1` is set, and the only literal signing values are the template's debug ones (spec: "Generated native project")
- [x] 2.2 Run `./gradlew --no-daemon bundleRelease` in `android/` with no `HABITS_UPLOAD_*` variable set; verify it fails before any compile or bundle task, the error lists all four names, and no `android/app/build/outputs/bundle/release/app-release.aab` exists (spec: "A variable is missing")
- [x] 2.3 Run `HABITS_UPLOAD_STORE_FILE=/nonexistent/x.jks HABITS_UPLOAD_KEY_ALIAS=a HABITS_UPLOAD_STORE_PASSWORD=x HABITS_UPLOAD_KEY_PASSWORD=x ./gradlew --no-daemon bundleRelease` (dummy values, not secrets); verify it fails with an error naming `HABITS_UPLOAD_STORE_FILE` (spec: "The keystore file is missing")
- [x] 2.4 Run `npx expo run:android` with no `HABITS_UPLOAD_*` variable set; verify the debug build installs and the habit list appears on the emulator (spec: "Debug build without the variables")

## 3. Release instructions

- [x] 3.1 Add a "Release build" section to `README.md`: it states that this project builds and signs locally, not with EAS; covers creating the upload key (design.md, Decision 4); setting the variables in the build terminal only, never in a shell profile (Decision 3); raising `android.versionCode` before every upload after the first; `npx expo prebuild --platform android --clean`; `cd android && ./gradlew bundleRelease`; the output path; and the `keytool -printcert -jarfile` and `keytool -list -v` fingerprint check. Verify by reading that every command in it is one that tasks 2.x or 4.x ran, and that it contains no password, alias or path other than the suggested defaults

## 4. Signed release (owner)

- [x] 4.1 **(owner)** Create the upload key with the README command, outside the repository, and back it up; verify `keytool -list -v -keystore <file>` shows the alias and prints its SHA-256 fingerprint
- [x] 4.2 **(owner)** In a fresh terminal, set the four variables as in the README, then run `npx expo prebuild --platform android --clean` and `cd android && ./gradlew bundleRelease`; verify the build succeeds and `android/app/build/outputs/bundle/release/app-release.aab` exists
- [x] 4.3 **(owner)** Run `keytool -printcert -jarfile android/app/build/outputs/bundle/release/app-release.aab`; verify the SHA-256 fingerprint equals the one from 4.1 and the owner is not `CN=Android Debug` (spec: "All four variables are set", "The debug key is not used"). Report the fingerprint and the owner line
- [x] 4.4 **(owner)** In the same terminal, run `grep -rlF -- "$HABITS_UPLOAD_STORE_PASSWORD" android/ .` and the same for `$HABITS_UPLOAD_KEY_PASSWORD`; verify both print nothing (spec: "Signing values stay out of the project"). Report only "nothing found" or the file names
- [x] 4.5 **(owner)** In the same terminal, with Metro stopped, run `npx expo run:android --variant release --no-bundler` to install the signed release on the emulator
- [x] 4.6 With the release build from 4.5 installed and no Metro server running, the agent opens the app on the emulator; verify the habit list appears, and that checking off a habit shows it done and it stays done after the app is force-stopped and reopened (spec: "Release build on the emulator")

## 5. Integration checks

- [x] 5.1 Verify nothing secret or generated is tracked: `git status --porcelain` lists only `plugins/`, `app.json`, `.gitignore`, `README.md` and this change's files, and `git ls-files | grep -Ei '\.(jks|keystore|p12)$'` prints nothing (spec: "Repository contents")
- [x] 5.2 Verify no new dependency: `git diff -- package.json package-lock.json` shows no change
- [x] 5.3 Run `npm test` and `npx tsc --noEmit`; verify both pass

## Workflow follow-up

- The owner uploads `app-release.aab` to Play Console (internal testing first), which registers the upload certificate with Play App Signing.
- Archive the change after review with `/openspec-archive-change`.
