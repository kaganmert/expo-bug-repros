# [expo-modules-core][Android] R8 strips `WorkletNativeRuntime.mHybridData` — `NoSuchFieldError` on first worklet execution in minified release builds

Minimal reproducible example for a crash in `expo-modules-core`'s worklet JNI
bridge. Any `@expo/ui` text field driven by an `ObservableState` with a
`'worklet'` onChange listener crashes the app on the **first keystroke** — but
only in **minified Android release builds**, which makes the bug easy to
misattribute to specific devices. Debug builds work fine.

- **SDK:** Expo SDK 57 (`expo@57.0.17`, `@expo/ui@57.0.14`, `react-native@0.86.3`)
- **Platform:** Android only
- **Environment:** release builds with `enableMinifyInReleaseBuilds: true` (the standard production configuration)
- **Status:** unreported upstream as of 2026-08-27; unfixed on `main` (SDK 58 line)
- **Reproduced:** 2026-08-27 with this project on a Galaxy S10e (Android 12) emulator — first keystroke in the release build crashes with the stack trace below; the debug build types fine
- **Video proof:** [`proof/crash-first-keystroke.mp4`](./proof/crash-first-keystroke.mp4) — recorded with [Argent](https://github.com/software-mansion/argent) (tap the field, type `1`, the app dies to the launcher on the first keystroke)

## Steps to reproduce

```sh
npm install
npx expo prebuild -p android
npx expo run:android --variant release
```

1. Launch the release build on any Android device or emulator.
2. Focus the text field.
3. Type a single character.

**Expected:** the worklet runs (non-digits are filtered) and the character
appears.

**Actual:** the app crashes immediately:

```
java.lang.NoSuchFieldError: no "Lcom/facebook/jni/HybridData;" field "mHybridData" in class "Lexpo/modules/kotlin/jni/worklets/WorkletNativeRuntime;" or its superclasses
    at expo.modules.kotlin.jni.worklets.Worklet.execute(Native Method)
    at expo.modules.kotlin.jni.worklets.Worklet.a(...)
    at expo.modules.ui.state.WorkletCallback.T1(...)
    at expo.modules.ui.state.ObservableState.e2(...)
    ...
    at androidx.compose.ui.platform.AndroidComposeView.dispatchKeyEvent(...)
```

Capture it with:

```sh
adb logcat -b crash
```

To confirm the control case, run the debug variant
(`npx expo run:android`) — typing works because minification is off.

## The repro in one file

[`App.js`](./App.js) renders a universal `@expo/ui` `TextInput` backed by
`useNativeState("")` and assigns the documented per-keystroke sanitization
worklet to `state.onChange`:

```js
state.onChange = (next) => {
  "worklet";
  const cleaned = next.replace(/[^0-9]/g, "");
  if (cleaned !== next) {
    state.value = cleaned;
  }
};
```

Executing that worklet is what resolves `WorkletNativeRuntime.mHybridData`
from native code — and what crashes when R8 has stripped the field.

[`app.json`](./app.json) enables minification via `expo-build-properties`
(`android.enableMinifyInReleaseBuilds: true`). No custom Babel config is
needed: with `react-native-worklets` installed, `babel-preset-expo`
automatically adds `react-native-worklets/plugin`, so the `'worklet'`
directive compiles into a serializable worklet.

## Root cause

`WorkletNativeRuntime.kt` holds its fbjni `HybridData` in a private,
write-only field with **no `@DoNotStrip` annotation**:

```kotlin
// packages/expo-modules-core/android/src/main/java/expo/modules/kotlin/jni/worklets/WorkletNativeRuntime.kt
class WorkletNativeRuntime(
  jsRuntimePointer: Long
) {
  private val mHybridData = initHybrid(jsRuntimePointer)

  external fun initHybrid(jsRuntimePointer: Long): HybridData
}
```

No rule in `expo-modules-core/android/proguard-rules.pro` covers it either, so
R8 removes the field: it is assigned but never read from Java/Kotlin, and JNI
reads are invisible to R8's static analysis. The class **name** survives via
AGP's default `-keepclasseswithmembernames class * { native <methods>; }`
rule, so nothing fails at startup — the crash surfaces only at the first
`Worklet.execute`, when fbjni's `HybridClass` resolves `mHybridData` by name
(`kJavaDescriptor = "Lexpo/modules/kotlin/jni/worklets/WorkletNativeRuntime;"`
in `WorkletNativeRuntime.h`).

`Serializable.kt` in the same package already does this correctly:

```kotlin
@DoNotStrip
class Serializable @DoNotStrip private constructor(
  @DoNotStrip private val mHybridData: HybridData,
```

This is the same class of bug fixed before in
[expo/expo#33011](https://github.com/expo/expo/pull/33011)
(`SharedObject.getSharedObjectId()` under proguard) and
[expo/expo#32783](https://github.com/expo/expo/pull/32783) (`@DoNotStrip` on
`Either` types) — `WorkletNativeRuntime` was missed. The file is unchanged on
`main`, so the SDK 58 line is affected too.

## Suggested fix

Mirror `Serializable.kt`:

```kotlin
import expo.modules.core.interfaces.DoNotStrip

@DoNotStrip
class WorkletNativeRuntime(
  jsRuntimePointer: Long
) {
  @DoNotStrip
  private val mHybridData = initHybrid(jsRuntimePointer)

  external fun initHybrid(jsRuntimePointer: Long): HybridData
}
```

The existing `-keep @expo.modules.core.interfaces.DoNotStrip class *` /
`-keepclassmembers` rules in `proguard-rules.pro` then cover it. We verified
this fix as a local `pnpm patch` on `expo-modules-core@57.0.14` in a
production app: with only this change, the release-build crash is gone.

### Workaround (until fixed upstream)

Either patch the annotation in as above, or add a targeted keep rule via
`expo-build-properties`:

```json
["expo-build-properties", {
  "android": {
    "extraProguardRules": "-keepclassmembers class expo.modules.kotlin.jni.worklets.WorkletNativeRuntime { com.facebook.jni.HybridData mHybridData; }"
  }
}]
```

(Not enabled in this repro so the crash stays reproducible.)

## Environment

```
expo-env-info 2.1.0 environment info:
  System:
    OS: macOS 26.6.2
    Shell: 5.9 - /bin/zsh
  Binaries:
    Node: 24.14.1
    npm: 11.12.0
  npmPackages:
    expo: ~57.0.17 => 57.0.17
    react: 19.2.3 => 19.2.3
    react-native: 0.86.3 => 0.86.3
  Expo Workflow: managed
```

`npx expo-doctor@latest`: 21/21 checks passed.
