import { hasNativeModules } from "../utils/environment";

const enabled = hasNativeModules;

let analyticsInstance;

function getAnalytics() {
  if (!enabled) return null;

  if (!analyticsInstance) {
    try {
      const analyticsModule = require("@react-native-firebase/analytics").default;
      analyticsInstance = analyticsModule();
    } catch {
      analyticsInstance = null;
    }
  }

  return analyticsInstance;
}

function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null),
  );
}

export async function logAppOpen() {
  const analytics = getAnalytics();
  if (!analytics) return;

  try {
    if (typeof analytics.logAppOpen === "function") {
      await analytics.logAppOpen();
    } else {
      await analytics.logEvent("app_opened");
    }
  } catch {
    // Analytics should never affect app behavior.
  }
}

export async function logScreenView(routeName) {
  const analytics = getAnalytics();
  if (!analytics || !routeName) return;

  try {
    await analytics.logScreenView({
      screen_name: routeName,
      screen_class: routeName,
    });
  } catch {
    // Analytics should never affect navigation.
  }
}

export async function logAnalyticsEvent(name, params) {
  const analytics = getAnalytics();
  if (!analytics || !name) return;

  try {
    await analytics.logEvent(name, cleanParams(params));
  } catch {
    // Ignore invalid event names/params and native analytics failures.
  }
}
