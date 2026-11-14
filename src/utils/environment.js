import { isRunningInExpoGo } from "expo";
import Constants, { ExecutionEnvironment } from "expo-constants";
import { Platform } from "react-native";

// Expo Go doesn't ship Firebase, AdMob, or a working notification-channel
// setup, so all of those must be skipped there. From SDK 58 the reliable
// check is `isRunningInExpoGo()` (Constants.executionEnvironment no longer
// reports "storeClient" in Expo Go); the old check is kept as a fallback.
export const isExpoGo =
  isRunningInExpoGo() ||
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

// True in dev/production builds on a phone — where native modules exist.
export const hasNativeModules = Platform.OS !== "web" && !isExpoGo;
