# habits: build a mobile app with OpenSpec and an AI agent

The companion repository of a free YouTube course by [MSC Labs](https://msclabs.tr/en). We build a
small habit tracker for Android with [Expo](https://expo.dev) and TypeScript,
[OpenSpec](https://github.com/Fission-AI/OpenSpec) for the specs and Claude Code as the agent. Every
decision is written down as a spec before the agent writes code.

Each episode ends on a tag, so you can start from any of them:

| Tag | Episode | What happens |
|---|---|---|
| `ep1` | [Setup](https://youtu.be/bW3eXqWYdxs) | An empty folder becomes an Expo app on the phone; OpenSpec is set up and the project context is written; the agent suggests the first change |
| `ep2` | [Review the plan](https://youtu.be/21YAo_X0Des) | One prompt answers the agent's question; the agent writes the OpenSpec plan for the first change, and the plan is reviewed and fixed by hand before any code |
| `ep3` | [Apply the plan](https://youtu.be/ppbDz16kEFM) | The agent writes the code and 30 tests and stops before an unapproved install; its claims are checked, the app is checked on the emulator, and the last boxes are ticked by hand |
| `ep4` | [Streak rules](https://youtu.be/Fz99Yns292o) | The agent lists the rules it would otherwise guess and they are decided in one prompt; its reason for Berlin-time tests is checked and one scenario gets an exact count; the scenario it left without a test is found, and the streak is checked on the emulator across date changes |
| `ep5` | [Fix a midnight bug](https://youtu.be/TtK0g2m0u4M) | A tap at 00:00 with the app left open is saved for yesterday; the agent names the requirement it breaks and the wording that let it through, two requirements are changed as MODIFIED and nothing else is removed, the tests are found to have run in the wrong time zone and are fixed, and the same midnight is checked on the emulator |
| `ep6` | [The release build](https://youtu.be/MhlJvYjtFbk) | The agent plans a Play release while the upload key stays with the owner; a config plugin reads four environment variables and stops a release build without them; the owner creates the key, builds and checks the signer, searches the project for the password, and installs the signed release; the upload stays with a person |

## Run it

You need Node.js 22.20 or newer and an Android emulator or phone (Android Studio sets one up).

```sh
git clone https://github.com/msc-labss/mobile-app-course habits
cd habits
git checkout ep1
npm install
npx expo run:android
```

Change `expo.android.package` in `app.json` to a name of your own before you build.

Run the tests (no phone needed):

```sh
npm test
```

## Release build

This project builds and signs the Google Play bundle locally, on your own machine. It does not use
EAS Build or EAS Submit, whatever `AGENTS.md` says. The release is signed with your upload key, and
Play App Signing re-signs it with Google's key. A release build without the upload key stops with an
error. It never falls back to the debug key. Debug builds (`npx expo run:android`) need none of this.

### 1. Create the upload key (once)

Keep the key outside the repository and back it up. `keytool` asks for the password, so it never
appears on a command line:

```sh
mkdir -p ~/keys && chmod 700 ~/keys
keytool -genkeypair -v -storetype PKCS12 -keystore ~/keys/habits-upload.jks \
  -alias habits-upload -keyalg RSA -keysize 2048 -validity 10000
```

The path and alias are suggestions; choose your own if you like. With PKCS12, the key password is the
store password.

### 2. Raise the version code

Play rejects a version code it has already seen. The first upload uses `1`. Before every upload
after that, raise `expo.android.versionCode` in `app.json` by one.

### 3. Set the variables in the terminal you build in

Set them in that terminal session only, never in `~/.bashrc`, `~/.profile` or
`~/.gradle/gradle.properties`. `read -rs` keeps the passwords off the screen and out of the shell
history:

```sh
export HABITS_UPLOAD_STORE_FILE="$HOME/keys/habits-upload.jks"
export HABITS_UPLOAD_KEY_ALIAS=habits-upload
read -rsp 'Store password: ' HABITS_UPLOAD_STORE_PASSWORD; echo; export HABITS_UPLOAD_STORE_PASSWORD
read -rsp 'Key password: '   HABITS_UPLOAD_KEY_PASSWORD;   echo; export HABITS_UPLOAD_KEY_PASSWORD
```

The project only contains these names. `android/app/build.gradle` reads the values when Gradle runs,
and they are never written to disk.

### 4. Build the bundle

In the same terminal:

```sh
npx expo prebuild --platform android --clean
cd android && ./gradlew bundleRelease
```

The bundle is `android/app/build/outputs/bundle/release/app-release.aab`.

### 5. Check the signature

The bundle's SHA-256 fingerprint must equal your upload key's, and its owner must not be
`CN=Android Debug`. From the project root:

```sh
keytool -printcert -jarfile android/app/build/outputs/bundle/release/app-release.aab
keytool -list -v -keystore "$HABITS_UPLOAD_STORE_FILE" -alias "$HABITS_UPLOAD_KEY_ALIAS"
```

## OpenSpec

```sh
npm install -g @fission-ai/openspec@latest
```

The OpenSpec skills are already in the repository (`.agents/skills/`, linked from `.claude/skills/`),
because `openspec init` ran with `--scope project`. The project context the agent receives with every
step is in `openspec/config.yaml`. Then, in Claude Code:

```
/openspec I want a simple habit tracker. What should the first small change be? Do not write files yet.
```

Your agent will answer differently from the one in the video; that is expected.

## Licence

The project started from Expo's `blank-typescript` template (MIT, © 650 Industries, Inc.; see
`LICENSE`). Everything MSC Labs added is MIT as well.
