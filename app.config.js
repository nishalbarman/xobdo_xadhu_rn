export default () => ({
  expo: {
    name: process.env.EXPO_APP_NAME || "Xobdo",
    slug: "xobdo",
    version: process.env.EXPO_APP_VERSION || "1.0.0",
    orientation: "portrait",
    icon: "./src/assets/appicon.png",
    scheme: "xobdo",
    ios: {
      supportsTablet: true,
      bundleIdentifier: process.env.EXPO_APP_PACKAGE || "com.technoapps.asaudio",
      buildNumber: process.env.EXPO_APP_VERSION_CODE || "1",
      infoPlist: {
        UIBackgroundModes: ["audio"],
      },
    },
    android: {
      package: process.env.EXPO_APP_PACKAGE || "com.technoapps.asaudio",
      versionCode: parseInt(process.env.EXPO_APP_VERSION_CODE || "1", 10),
      adaptiveIcon: {
        backgroundColor: "#f2f2f4",
        foregroundImage: "./src/assets/appicon.png",
      },
    },
    plugins: [
      [
        "expo-build-properties",
        {
          android: {
            usesCleartextTraffic: true,
          },
        },
      ],
      [
        "onesignal-expo-plugin",
        {
          mode: "production",
        },
      ],
      [
        "expo-audio",
        {
          enableBackgroundPlayback: true,
        },
      ],
      "expo-router",
      "expo-status-bar",
    ],
    extra: {
      oneSignalAppId: "e5cc22ae-0df2-42dc-b208-01bce171ca14",
    },
  },
});