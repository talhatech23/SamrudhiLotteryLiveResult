import React from 'react';
import {View, Text, Image, StyleSheet} from 'react-native';
import Feather from "@expo/vector-icons/Feather";
import {ScreenLayout, Card} from '../components';
import {colors, font, space} from '../utils/theme';
import {useLanguage} from '../context/LanguageContext';

const APP_VERSION = '1.0.0';

export default function AboutScreen({navigation}) {
  const {t} = useLanguage ();
  const features = t ('about.features');

  return (
    <ScreenLayout
      title={t ('menu.about')}
      subtitle={t ('about.subtitle')}
      onBack={() => navigation.goBack ()}
      adPlacement="native"
    >
      <Card>
        <View style={s.brand}>
          <Image
            source={require ('../../assets/icon.png')}
            style={s.logo}
            accessibilityIgnoresInvertColors
          />
          <Text style={s.appName}>{t ('appTitle')}</Text>
        </View>
        <Text style={s.tagline}>{t ('about.tagline')}</Text>
      </Card>

      <Card rows title={t ('about.featuresTitle')}>
        {features.map ((feature, i) => (
          <View
            key={i}
            style={[
              s.featureRow,
              i === features.length - 1 && s.featureRowLast,
            ]}
          >
            <Feather
              name="check-circle"
              size={17}
              color={colors.primary}
              style={s.featureIcon}
            />
            <Text style={s.featureText}>{feature}</Text>
          </View>
        ))}
      </Card>

      <Card title={t ('about.sourceTitle')}>
        <Text style={s.body}>{t ('about.sourceBody')}</Text>
      </Card>

      <Text style={s.version}>
        {t ('about.versionLabel')} {APP_VERSION}
      </Text>
    </ScreenLayout>
  );
}

const s = StyleSheet.create ({
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 52,
    height: 52,
    borderRadius: 14,
    marginRight: space.md,
  },
  appName: {
    flex: 1,
    fontFamily: font.extrabold,
    fontSize: 18,
    color: colors.text,
  },
  tagline: {
    fontFamily: font.regular,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.muted,
    marginTop: 6,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: space.xl,
    paddingVertical: space.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  featureRowLast: {
    borderBottomWidth: 0,
  },
  featureIcon: {
    marginRight: space.md,
    marginTop: 1,
  },
  featureText: {
    flex: 1,
    fontFamily: font.regular,
    fontSize: 13.5,
    lineHeight: 19,
    color: colors.text,
  },
  body: {
    fontFamily: font.regular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
  },
  version: {
    fontFamily: font.regular,
    fontSize: 12,
    color: colors.placeholder,
    textAlign: 'center',
    marginTop: space.sm,
    marginBottom: space.lg,
  },
});
