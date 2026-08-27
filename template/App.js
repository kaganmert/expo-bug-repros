import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";

/**
 * REPRO GOES HERE.
 *
 * Keep this file as close to the bug as possible: one screen, one interaction,
 * no styling beyond what the bug needs. If the bug needs an extra package,
 * add it with `npx expo install <package>` so the SDK-compatible version is
 * picked.
 */
export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>expo-bug-repro-template</Text>
      <Text style={styles.instructions}>
        Replace this screen with the minimal steps that trigger the bug, then
        describe them in README.md.
      </Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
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
});
