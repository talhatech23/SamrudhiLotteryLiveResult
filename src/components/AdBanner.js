import React from 'react';
import {View, StyleSheet} from 'react-native';
import {Ads} from '../services/mobileAds';
import {colors, space} from '../utils/theme';
const {BANNER_AD_UNIT_ID} = require('../constants/adMob');

export default function AdBanner () {
  if (!Ads) return null;
  const {BannerAd, BannerAdSize} = Ads;
  return (
    <View style={s.wrap}>
      <BannerAd unitId={BANNER_AD_UNIT_ID} size={BannerAdSize.BANNER} />
    </View>
  );
}

const s = StyleSheet.create ({
  wrap: {
    alignItems: 'center',
    paddingTop: space.xl,
    paddingBottom: space.md,
    backgroundColor: colors.bg,
  },
});
