import Constants from "expo-constants";
import { isExpoGo } from "../utils/environment";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

const CHANNEL_ID = "results";
const DEVICE_PUSH_TOKEN_KEY = "@kerala_lottery/device_push_token";
const PUSH_TOKEN_REGISTRATION_URL =
  Constants.expoConfig?.extra?.pushTokenRegistrationUrl ||
  Constants.manifest?.extra?.pushTokenRegistrationUrl;

let pushTokenSubscription = null;

// FCM topic the notifier server broadcasts to. The app subscribes ITSELF, so no
// public server URL is needed. Test builds use "samrudhi_lottery_test" (eas.json).
const FCM_TOPIC = process.env.EXPO_PUBLIC_FCM_TOPIC || "samrudhi_lottery";

// The server sends the "new result" push to the topic, so the app must not
// also fire its own local notification for the same result.
export const isServerPushEnabled = true;

// Subscribes this phone to the topic. Safe to call on every app start —
// Firebase ignores repeat subscriptions. Android only (iOS isn't set up yet).
async function subscribeToResultsTopic() {
  if (Platform.OS !== "android" || isExpoGo) return;
  try {
    // Required lazily: Firebase's native module doesn't exist in Expo Go.
    const { getMessaging, subscribeToTopic } = require("@react-native-firebase/messaging");
    await subscribeToTopic(getMessaging(), FCM_TOPIC);
  } catch {
    // No internet right now — it will retry on the next app start.
  }
}

// Pulls resultId out of a notification tap, wherever it ended up:
// - local notifications (notifyNewResult)       → content.data.resultId
// - server pushes (FCM) on Android              → content.data.resultId, or
//   inside content.data.body (JSON string), or trigger.remoteMessage.data
export function getResultIdFromResponse(response) {
  const request = response?.notification?.request;
  const data = request?.content?.data || {};
  const remote = request?.trigger?.remoteMessage?.data || {};

  let fromBody;
  for (const raw of [data.body, remote.body]) {
    if (typeof raw === "string") {
      try { fromBody = JSON.parse(raw)?.resultId; } catch {}
      if (fromBody) break;
    }
  }

  const id = data.resultId ?? remote.resultId ?? fromBody;
  return id ? Number(id) : null;
}

// expo-notifications throws synchronously the moment it's imported on
// Android inside Expo Go (removed there as of SDK 53 — dev build only).
// So the require itself must be guarded, not just the calls into it.
export const isExpoGoAndroid = Platform.OS === "android" && isExpoGo;

// Skipped entirely in Expo Go: remote push is unavailable there and Android
// channel setup throws a native NullPointerException.
export const Notifications = isExpoGo ? null : require("expo-notifications");

if (Notifications) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

// Creates the Android channel and asks for permission. Safe to call every
// app start — both calls are no-ops once already granted/created.
export async function initNotifications() {
  if (!Notifications) return;

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: "Lottery results",
      importance: Notifications.AndroidImportance.HIGH,
    });
  }

  const { status } = await Notifications.getPermissionsAsync();
  if (status !== "granted") {
    await Notifications.requestPermissionsAsync();
  }

  await registerForFirebasePushNotifications();
  await subscribeToResultsTopic();

  if (!pushTokenSubscription) {
    pushTokenSubscription = Notifications.addPushTokenListener((token) => {
      saveAndSyncDevicePushToken(token);
    });
  }
}

export async function getStoredDevicePushToken() {
  try {
    const raw = await AsyncStorage.getItem(DEVICE_PUSH_TOKEN_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function registerForFirebasePushNotifications() {
  if (!Notifications || Platform.OS === "web") return null;

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  const finalStatus =
    existingStatus === "granted"
      ? existingStatus
      : (await Notifications.requestPermissionsAsync()).status;

  if (finalStatus !== "granted") return null;

  try {
    const token = await Notifications.getDevicePushTokenAsync();
    await saveAndSyncDevicePushToken(token);
    return token;
  } catch {
    return null;
  }
}

async function saveAndSyncDevicePushToken(token) {
  if (!token?.data) return;

  const payload = {
    token: token.data,
    type: token.type,
    platform: Platform.OS,
    appId: Constants.expoConfig?.android?.package || Constants.expoConfig?.ios?.bundleIdentifier,
    updatedAt: new Date().toISOString(),
  };

  try {
    await AsyncStorage.setItem(DEVICE_PUSH_TOKEN_KEY, JSON.stringify(payload));
    await syncDevicePushToken(payload);
  } catch {
    // Registration should never block app startup.
  }
}

async function syncDevicePushToken(payload) {
  if (!PUSH_TOKEN_REGISTRATION_URL) return;

  try {
    await fetch(PUSH_TOKEN_REGISTRATION_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    // Token is stored locally and addPushTokenListener will retry on rotation.
  }
}

// Fires an immediate local notification into the system tray for a newly
// declared result. `resultId` is carried in `data` so a tap can look the
// result back up (see NotificationsScreen's onOpen for the same pattern).
export async function notifyNewResult({ drawName, resultId }) {
  if (!Notifications) return;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "New result declared",
      body: drawName,
      data: { resultId },
      ...(Platform.OS === "android" ? { channelId: CHANNEL_ID } : {}),
    },
    trigger: null,
  });
}