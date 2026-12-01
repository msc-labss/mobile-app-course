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
