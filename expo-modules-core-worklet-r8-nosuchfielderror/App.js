import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Host, TextInput, useNativeState } from "@expo/ui";

/**
 * Minimal reproduction of the R8 crash in expo-modules-core's worklet JNI
 * bridge. The text field's observable state gets a `'worklet'` onChange
 * listener — the documented pattern for per-keystroke sanitization. In a
 * minified Android release build, the FIRST keystroke crashes the app:
 *
 *   java.lang.NoSuchFieldError: no "Lcom/facebook/jni/HybridData;" field
 *   "mHybridData" in class "Lexpo/modules/kotlin/jni/worklets/WorkletNativeRuntime;"
 *
 * Debug builds (minification off) work fine.
 */
export default function App() {
  const state = useNativeState("");

  useEffect(() => {
    // Assigning the worklet listener is the documented ObservableState
    // contract; executing it is what resolves WorkletNativeRuntime.mHybridData
    // from native code and crashes when R8 has stripped the field.
    state.onChange = (next) => {
      "worklet";
      const cleaned = next.replace(/[^0-9]/g, "");
      if (cleaned !== next) {
        state.value = cleaned;
      }
    };
    return () => {
      state.onChange = null;
    };
  }, [state]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        expo-modules-core worklet R8 crash repro
      </Text>
      <Text style={styles.instructions}>
        Build a minified RELEASE build, focus the field below, and type one
        character. The app crashes with NoSuchFieldError: mHybridData.
      </Text>
      <View style={styles.field}>
        <Host style={{ flex: 1 }}>
          <TextInput
            value={state}
            keyboardType="number-pad"
            placeholder="Type here to crash (release build)"
            testID="crash-input"
          />
        </Host>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "stretch",
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
  },
  instructions: {
    fontSize: 14,
    color: "#444",
    textAlign: "center",
  },
  field: {
    height: 56,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    overflow: "hidden",
  },
});
