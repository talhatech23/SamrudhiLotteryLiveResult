import { Ads } from './mobileAds';
const {INTERSTITIAL_AD_UNIT_ID} = require('../constants/adMob');

// null when ads aren't available (Expo Go) — every call below is then a no-op.
const interstitial = Ads
  ? Ads.InterstitialAd.createForAdRequest (INTERSTITIAL_AD_UNIT_ID)
  : null;
let loaded = false;
let showing = false;
let configured = false;

export function preloadInterstitial () {
  if (configured || !interstitial) return;
  configured = true;
  const {AdEventType} = Ads;

  interstitial.addAdEventListener (AdEventType.LOADED, () => {
    loaded = true;
  });
  interstitial.addAdEventListener (AdEventType.CLOSED, () => {
    loaded = false;
    showing = false;
    interstitial.load ();
  });
  interstitial.addAdEventListener (AdEventType.ERROR, () => {
    loaded = false;
    showing = false;
  });

  interstitial.load ();
}

export function showInterstitial () {
  if (!interstitial || !loaded || showing) return false;
  loaded = false;
  showing = true;
  interstitial.show ();
  return true;
}
