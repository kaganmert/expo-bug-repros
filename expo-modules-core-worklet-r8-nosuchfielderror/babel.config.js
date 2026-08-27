module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    // Required so the `'worklet'` directive in App.js is compiled into a
    // serializable worklet that expo-modules-core executes on the UI runtime.
    plugins: ["react-native-worklets/plugin"],
  };
};
