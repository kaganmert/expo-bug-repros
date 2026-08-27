# expo-bug-repros

Minimal reproducible examples for Expo SDK bugs, one folder per bug. Each
repro is a standalone `create-expo-app` project whose README is a complete,
submission-ready SDK bug report (root cause, stack trace, suggested fix).

## Repros

| Folder | Bug | Status |
| --- | --- | --- |
| [`expo-modules-core-worklet-r8-nosuchfielderror`](./expo-modules-core-worklet-r8-nosuchfielderror) | R8 strips `WorkletNativeRuntime.mHybridData` — any `@expo/ui` field with a worklet `onChange` crashes with `NoSuchFieldError` on the first keystroke in minified Android release builds (SDK 57, also present on `main`) | Not yet reported upstream |
