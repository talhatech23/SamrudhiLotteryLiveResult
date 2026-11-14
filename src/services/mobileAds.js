import { hasNativeModules } from "../utils/environment";

// react-native-google-mobile-ads is a native module that Expo Go doesn't
// ship, and importing it there crashes the app at startup
// ("RNGoogleMobileAdsModule could not be found"). Every ad file goes through
// this guarded require instead; in Expo Go (or on web) `Ads` is null and the
// app simply runs without ads. Dev/production builds get real ads.
// Master switch for banner, native and interstitial ads. Set to `false` to
// run the app without ads (e.g. while testing).
export const ADS_ENABLED = true;

let ads = null;
if (ADS_ENABLED && hasNativeModules) {
  try {
    ads = require("react-native-google-mobile-ads");
  } catch {
    ads = null;
  }
}

export const Ads = ads;

export function initializeAds() {
  if (!Ads) return;
  try {
    Ads.default().initialize();
  } catch {
    // ads must never block the app
  }
}
