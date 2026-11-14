import React, { useEffect, useRef, useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { Ads } from "../services/mobileAds";
import { colors, font, radius, space } from "../utils/theme";
import AdBanner from "./AdBanner";
const { NATIVE_AD_UNIT_ID } = require("../constants/adMob");

// Ads aren't available in Expo Go — render nothing there.
export default function NativeAdCard() {
  return Ads ? <NativeAdCardInner /> : null;
}

function NativeAdCardInner() {
  const { NativeAd, NativeAdView, NativeAsset, NativeAssetType, NativeMediaView } = Ads;
  const [nativeAd, setNativeAd] = useState(null);
  const [failed, setFailed] = useState(false);
  const nativeAdRef = useRef(null);

  useEffect(() => {
    let active = true;

    NativeAd.createForAdRequest(NATIVE_AD_UNIT_ID)
      .then((ad) => {
        if (!active) {
          ad.destroy();
          return;
        }
        nativeAdRef.current = ad;
        setNativeAd(ad);
      })
      .catch(() => {
        if (active) setFailed(true);
      });

    return () => {
      active = false;
      nativeAdRef.current?.destroy();
      nativeAdRef.current = null;
    };
  }, []);

  if (failed) return <AdBanner />;
  if (!nativeAd) return null;

  return (
    <NativeAdView nativeAd={nativeAd} style={s.card}>
      <View style={s.header}>
        {nativeAd.icon?.url && (
          <NativeAsset assetType={NativeAssetType.ICON}>
            <Image source={{ uri: nativeAd.icon.url }} style={s.icon} />
          </NativeAsset>
        )}
        <View style={s.heading}>
          <Text style={s.adLabel}>ADVERTISEMENT</Text>
          <NativeAsset assetType={NativeAssetType.HEADLINE}>
            <Text style={s.headline} numberOfLines={2}>
              {nativeAd.headline}
            </Text>
          </NativeAsset>
        </View>
      </View>

      <NativeMediaView resizeMode="contain" style={s.media} />

      {!!nativeAd.body && (
        <NativeAsset assetType={NativeAssetType.BODY}>
          <Text style={s.body} numberOfLines={2}>{nativeAd.body}</Text>
        </NativeAsset>
      )}

      {!!nativeAd.callToAction && (
        <NativeAsset assetType={NativeAssetType.CTA}>
          <Text style={s.cta}>{nativeAd.callToAction}</Text>
        </NativeAsset>
      )}
    </NativeAdView>
  );
}

const s = StyleSheet.create({
  card: {
    marginTop: space.sm,
    marginBottom: space.sm,
    padding: space.sm,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
  },
  heading: {
    flex: 1,
    marginLeft: space.md,
  },
  adLabel: {
    color: colors.muted,
    fontFamily: font.semibold,
    fontSize: 10,
    letterSpacing: 0.5,
  },
  headline: {
    color: colors.text,
    fontFamily: font.semibold,
    fontSize: 15,
    marginTop: 2,
  },
  media: {
    height: 120,
    aspectRatio: 16 / 9,
    alignSelf: "center",
    marginTop: space.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.cardAlt,
  },
  body: {
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 13,
    lineHeight: 18,
    marginTop: space.sm,
  },
  cta: {
    alignSelf: "flex-end",
    color: colors.white,
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    marginTop: space.sm,
    fontFamily: font.semibold,
    fontSize: 13,
  },
});
