import React from 'react';
import {View, Text, Pressable, Linking, StyleSheet} from 'react-native';
import Feather from "@expo/vector-icons/Feather";
import {ScreenLayout, Card} from '../components';
import {colors, font, space, radius} from '../utils/theme';
import {useLanguage} from '../context/LanguageContext';

// TODO: replace with the real support contact details before release.
const EMAIL = 'info@process.com.pk';
const PHONE = '+92 340 7313709';
const ADDRESS = 'Dunya Pur Road, Tibba Sultan Pur, District Vehari, 61170';

export default function ContactScreen({navigation}) {
  const {t} = useLanguage ();

  return (
    <ScreenLayout
      title={t ('menu.contact')}
      subtitle={t ('contact.subtitle')}
      onBack={() => navigation.goBack ()}
      adPlacement="native"
    >
      <Card>
        <Text style={s.intro}>{t ('contact.intro')}</Text>
      </Card>

      <Card rows>
        <Pressable
          style={({pressed}) => [s.row, pressed && s.rowPressed]}
          onPress={() => Linking.openURL (`mailto:${EMAIL}`)}
          accessibilityRole="button"
        >
          <View style={s.iconWrap}>
            <Feather name="mail" size={18} color={colors.primary} />
          </View>
          <View style={s.rowText}>
            <Text style={s.rowLabel}>{t ('contact.emailLabel')}</Text>
            <Text style={s.rowValue}>{EMAIL}</Text>
          </View>
        </Pressable>

        <Pressable
          style={({pressed}) => [s.row, pressed && s.rowPressed]}
          onPress={() => Linking.openURL (`tel:${PHONE.replace (/\s/g, '')}`)}
          accessibilityRole="button"
        >
          <View style={s.iconWrap}>
            <Feather name="phone" size={18} color={colors.primary} />
          </View>
          <View style={s.rowText}>
            <Text style={s.rowLabel}>{t ('contact.phoneLabel')}</Text>
            <Text style={s.rowValue}>{PHONE}</Text>
          </View>
        </Pressable>

        <View style={[s.row, s.rowLast]}>
          <View style={s.iconWrap}>
            <Feather name="map-pin" size={18} color={colors.primary} />
          </View>
          <View style={s.rowText}>
            <Text style={s.rowLabel}>{t ('contact.addressLabel')}</Text>
            <Text style={s.rowValue}>{ADDRESS}</Text>
          </View>
        </View>
      </Card>
    </ScreenLayout>
  );
}

const s = StyleSheet.create ({
  intro: {
    fontFamily: font.regular,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.muted,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.xl,
    paddingVertical: space.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rowPressed: {
    backgroundColor: colors.cardAlt,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: space.md,
  },
  rowText: {
    flex: 1,
    minWidth: 0,
  },
  rowLabel: {
    fontFamily: font.semibold,
    fontSize: 11.5,
    color: colors.muted,
  },
  rowValue: {
    fontFamily: font.medium,
    fontSize: 14.5,
    color: colors.text,
    marginTop: 2,
  },
});
