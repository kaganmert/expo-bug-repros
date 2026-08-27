# [package][platform] One-line title: what breaks, where, and under which condition

<!--
Template for an expo/expo SDK Bug Report. Mirrors the fields of
https://github.com/expo/expo/blob/main/.github/ISSUE_TEMPLATE/0-bug_report.yml
so the README can be pasted into the issue form almost verbatim.
Delete every comment block before publishing.
-->

Minimal reproducible example for <one-sentence summary of the bug>.

- **SDK:** Expo SDK NN (`expo@x.y.z`, plus the versions of the packages involved)
- **Platform:** Android / iOS / both
- **Environment:** <!-- debug or release build? Expo Go or dev client? special config (e.g. minification, new arch)? -->
- **Status:** <!-- link to the upstream issue once filed; note if the bug also exists on `main` -->
- **Reproduced:** <!-- date + device/emulator where you last confirmed the crash with THIS project -->

## Steps to reproduce

```sh
npm install
npx expo prebuild -p android   # or: -p ios
npx expo run:android           # add --variant release for minified-release-only bugs
```

1. <!-- interaction step -->
2. <!-- interaction step -->

**Expected:** <!-- what should happen -->

**Actual:** <!-- what happens instead; paste the full stack trace / error output -->

```
<stack trace>
```

<!-- For Android crashes: `adb logcat -b crash`. For a control case, mention
the configuration where the bug does NOT reproduce (e.g. debug build).
Video proof: Argent lives in the sibling ../argent-workbench/ workspace —
ask your assistant there to boot the emulator, perform the failing
interaction, and record the screen; save the clip under proof/ and attach it
to the issue. -->

## The repro in one file

[`App.js`](./App.js) <!-- explain in 2-3 sentences what the file does and which
line triggers the bug. Link every config file that carries a repro-relevant
setting (app.json plugin config, metro.config.js, ...). -->

## Root cause

<!-- Optional but very effective: if you traced the bug into the SDK source,
show the offending upstream code, explain the mechanism, and link precedent
PRs/issues for the same class of bug. Delete the section if unknown. -->

## Suggested fix

<!-- Optional: the smallest upstream change that fixes it, ideally verified
locally via `npx patch-package` / `pnpm patch`. Include any workaround app
developers can use until it lands. Delete the section if unknown. -->

## Environment

```
<paste the output of: npx expo-env-info>
```

`npx expo-doctor@latest`: <!-- e.g. "21/21 checks passed" — fix failures before filing -->
