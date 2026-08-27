# expo-bug-repros

Minimal reproducible examples for Expo SDK bugs, one folder per bug. Each
repro is a standalone `create-expo-app` project whose README is a complete,
submission-ready SDK bug report (root cause, stack trace, suggested fix) —
paste it into the [expo/expo bug report form](https://github.com/expo/expo/issues/new/choose)
and link the repro folder as the minimal reproducible example.

## Creating a new repro

```sh
./new-repro.sh <kebab-case-slug>
```

Stamps a fresh project from [`template/`](./template) (blank Expo app +
bug-report README skeleton), renames the identifiers, and installs
dependencies. Then:

1. Write the smallest possible repro in `App.js` — add packages with
   `npx expo install` so SDK-compatible versions are picked.
2. Fill in the repro's `README.md`; it mirrors the fields of expo's SDK Bug
   Report issue template.
3. Add a row to the table below.

Tips learned the hard way:

- For minified-release-only bugs, enable R8 via `expo-build-properties`
  (`android.enableMinifyInReleaseBuilds: true`) and build with
  `npx expo run:android --variant release`.
- Don't add a custom `babel.config.js` unless the bug needs one: npm nests
  `babel-preset-expo` under `expo/`, so naming it from a root config fails
  with `Cannot find module 'babel-preset-expo'` — and `babel-preset-expo`
  already auto-includes plugins like `react-native-worklets/plugin` when the
  package is installed.
- Always confirm the control case (debug build / other platform) so the
  report can state exactly which configuration is broken.

## Video proof with Argent

[Argent](https://github.com/software-mansion/argent) lives in a separate
sibling workspace (`../argent-workbench/`, not part of this repo) so the
repros here stay minimal. It lets the coding agent drive iOS simulators and
Android emulators directly: boot a device, launch the repro, perform the
failing interaction, and capture screenshots or a screen recording.

Typical flow for a report:

1. Open your AI assistant in `../argent-workbench/` (its `.mcp.json`
   registers the Argent MCP server) and ask it to boot the target emulator,
   run the repro app, and **record the screen while performing the crashing
   interaction**.
2. Copy the recording into the repro's `proof/` folder (see
   `expo-modules-core-worklet-r8-nosuchfielderror/proof/` for an example).
3. Attach it to the GitHub issue next to the stack trace — video proof plus
   a runnable repro makes validation trivial for maintainers.

## Repros

| Folder | Bug | Status |
| --- | --- | --- |
| [`expo-modules-core-worklet-r8-nosuchfielderror`](./expo-modules-core-worklet-r8-nosuchfielderror) | R8 strips `WorkletNativeRuntime.mHybridData` — any `@expo/ui` field with a worklet `onChange` crashes with `NoSuchFieldError` on the first keystroke in minified Android release builds (SDK 57, also present on `main`). Reproduced on a Galaxy S10e (Android 12) emulator. | Not yet reported upstream |
