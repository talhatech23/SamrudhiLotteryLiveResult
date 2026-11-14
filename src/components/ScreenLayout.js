import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  RefreshControl,
  Modal,
  Share,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import * as Clipboard from "expo-clipboard";
import { useNavigation } from "@react-navigation/native";
import AdBanner from "./AdBanner";
import NativeAdCard from "./NativeAdCard";
import { colors, font, gradients, space, radius } from "../utils/theme";
import { LANGUAGES, MENU_ITEMS } from "../constants/appConfig";
import { useLanguage } from "../context/LanguageContext";
import useUnreadNotificationCount from "../hooks/useUnreadNotificationCount";
import { showInterstitial } from "../services/interstitialAd";

const MENU_ROUTES = {
  notifications: "Notifications",
  about: "About",
  privacy: "Privacy",
  // contact: "Contact",
};

export default function ScreenLayout({
  title,
  subtitle,
  onBack,
  children,
  adPlacement,
  refreshing = false,
  onRefresh,
}) {
  const [sheet, setSheet] = useState(null); // 'lang' | 'menu' | 'share' | null
  const [copied, setCopied] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const unreadCount = useUnreadNotificationCount();
  const headerTitle = title || t("appTitle");
  // No tab bar any more: every screen except Home is pushed on the stack,
  // so show a back arrow whenever there's somewhere to go back to.
  const back = onBack || (navigation.canGoBack() ? () => navigation.goBack() : null);

  const onMenuItemPress = (item) => {
    showInterstitial();

    if (item.id === "share") {
      setSheet("share");
      return;
    }
    setSheet(null);
    const route = MENU_ROUTES[item.id];
    if (route) navigation.navigate(route);
  };

  const onCopyLink = async () => {
    await Clipboard.setStringAsync(t("share.message"));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const onShareVia = () => {
    showInterstitial();
    setSheet(null);
    Share.share({ message: t("share.message") });
  };

  return (
    <View style={s.root}>
      <StatusBar style="light" />
      <SafeAreaView edges={["top"]} style={s.topSafe} />

      {/* header */}
      <View style={s.header}>
        <Pressable
          onPress={back || (() => setSheet("menu"))}
          style={s.headerBtn}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={back ? t("common.goBack") : t("menu.title")}
        >
          <Feather
            name={back ? "arrow-left" : "menu"}
            size={18}
            color={colors.white}
          />
          {!back && unreadCount > 0 && <View style={s.headerDot} />}
        </Pressable>

        <View style={s.titles}>
          <Text style={s.title} numberOfLines={1}>
            {headerTitle}
          </Text>
          {!!subtitle && (
            <Text style={s.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          )}
        </View>

        {!back && (
          <Pressable
            onPress={() => navigation.navigate("Notifications")}
            style={[s.headerBtn, s.headerBtnGap]}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={t("menu.notifications")}
          >
            <Feather name="bell" size={17} color={colors.white} />
            {unreadCount > 0 && <View style={s.headerDot} />}
          </Pressable>
        )}

        <Pressable
          onPress={() => setSheet("lang")}
          style={s.headerBtn}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={t("language.title")}
        >
          <Text style={s.lang}>{language.toUpperCase()}</Text>
        </Pressable>
      </View>

      {adPlacement === "banner" && <AdBanner />}

      <KeyboardAvoidingView
        style={s.keyboardArea}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={s.body}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
          showsVerticalScrollIndicator={false}
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[colors.primary]}
                tintColor={colors.primary}
              />
            ) : undefined
          }
        >
          {children}
          {adPlacement === "native" && <NativeAdCard />}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* bottom sheet: language or menu */}
      <Modal
        visible={sheet !== null}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => setSheet(null)}
      >
        <View style={s.modalFill}>
          <Pressable
            style={s.scrim}
            onPress={() => setSheet(null)}
            accessibilityLabel={t("common.close")}
          />
          <View style={[s.sheet, { paddingBottom: insets.bottom + space.xxl }]}>
            <View style={s.grab} />

            {sheet === "lang" ? (
              <>
                <Text style={s.sheetTitle}>{t("language.title")}</Text>
                <Text style={s.sheetSub}>{t("language.subtitle")}</Text>
                {LANGUAGES.map((l) => {
                  const active = l.id === language;
                  return (
                    <Pressable
                      key={l.id}
                      onPress={() => {
                        setLanguage(l.id);
                        setSheet(null);
                      }}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: active }}
                      style={[s.option, active && s.optionActive]}
                    >
                      <Text style={s.optionName}>{l.name}</Text>
                      <Text style={s.optionLabel}>{l.label}</Text>
                      <View style={[s.radio, active && s.radioActive]}>
                        {active && <View style={s.radioDot} />}
                      </View>
                    </Pressable>
                  );
                })}
              </>
            ) : sheet === "share" ? (
              <>
                <Text style={s.sheetTitle}>{t("menu.share")}</Text>
                <Text style={s.sheetSub}>{t("share.subtitle")}</Text>

                <Pressable
                  onPress={onCopyLink}
                  accessibilityRole="button"
                  style={({ pressed }) => [s.menuRow, pressed && s.pressed]}
                >
                  <Feather name="copy" size={19} color={colors.primary} style={s.menuIcon} />
                  <Text style={s.menuLabel}>
                    {copied ? t("share.copied") : t("share.copyLink")}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={onShareVia}
                  accessibilityRole="button"
                  style={({ pressed }) => [s.menuRow, s.menuRowLast, pressed && s.pressed]}
                >
                  <Feather name="share-2" size={19} color={colors.primary} style={s.menuIcon} />
                  <Text style={s.menuLabel}>{t("share.shareVia")}</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Text style={s.sheetTitle}>{t("menu.title")}</Text>
                <Text style={s.sheetSub}>{t("menu.subtitle")}</Text>
                {MENU_ITEMS.map((item, i) => (
                  <Pressable
                    key={item.id}
                    onPress={() => onMenuItemPress(item)}
                    accessibilityRole="button"
                    style={({ pressed }) => [
                      s.menuRow,
                      i === MENU_ITEMS.length - 1 && s.menuRowLast,
                      pressed && s.pressed,
                    ]}
                  >
                    <Feather name={item.icon} size={19} color={colors.primary} style={s.menuIcon} />
                    <Text style={s.menuLabel}>{t(`menu.${item.id}`)}</Text>
                    {item.id === "notifications" && unreadCount > 0 && (
                      <View style={s.badge}>
                        <Text style={s.badgeText}>{unreadCount > 9 ? "9+" : unreadCount}</Text>
                      </View>
                    )}
                  </Pressable>
                ))}
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  topSafe: {
    backgroundColor: colors.brand,
  },
  keyboardArea: {
    flex: 1,
  },
  body: {
    paddingHorizontal: space.lg,
    paddingTop: space.lg,
    paddingBottom: 40,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.brand,
    experimental_backgroundImage: gradients.header,
    paddingHorizontal: space.lg,
    paddingTop: 10,
    paddingBottom: 18,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  headerBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.primaryTint,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  headerDot: {
    position: "absolute",
    top: 5,
    right: 5,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.red,
    borderWidth: 1.5,
    borderColor: colors.brand,
  },
  headerBtnGap: {
    marginRight: 8,
  },
  lang: {
    fontFamily: font.bold,
    fontSize: 11,
    color: colors.white,
  },
  titles: {
    flex: 1,
    minWidth: 0,
    marginHorizontal: space.md,
  },
  title: { fontFamily: font.extrabold, fontSize: 17, color: colors.white, letterSpacing: 0.2 },
  subtitle: {
    fontFamily: font.regular,
    fontSize: 11.5,
    color: colors.white,
    opacity: 0.78,
    marginTop: 1,
  },

  modalFill: {
    flex: 1,
    justifyContent: "flex-end",
  },
  scrim: {
    flex: 1,
    backgroundColor: colors.overlay,
  },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: space.xl,
    paddingTop: 10,
  },
  grab: {
    width: 38,
    height: 4,
    borderRadius: 3,
    backgroundColor: "#DDE3E0",
    alignSelf: "center",
    marginBottom: space.lg,
  },
  sheetTitle: {
    fontFamily: font.bold,
    fontSize: 16,
    color: colors.text,
    marginBottom: 4,
  },
  sheetSub: {
    fontFamily: font.regular,
    fontSize: 13,
    color: colors.muted,
    marginBottom: space.lg,
  },

  option: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.line,
    marginBottom: 8,
  },
  optionActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  optionName: {
    flex: 1,
    fontFamily: font.semibold,
    fontSize: 15,
    color: colors.text,
  },
  optionLabel: {
    fontFamily: font.regular,
    fontSize: 13,
    color: colors.muted,
    marginRight: space.md,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#D2D8D5",
    alignItems: "center",
    justifyContent: "center",
  },
  radioActive: {
    borderColor: colors.primary,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },

  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: space.lg,
    paddingHorizontal: space.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  menuRowLast: {
    borderBottomWidth: 0,
  },
  menuIcon: {
    marginRight: space.md,
  },
  menuLabel: {
    flex: 1,
    fontFamily: font.medium,
    fontSize: 14.5,
    color: colors.text,
  },
  badge: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: 10,
    backgroundColor: colors.red,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    fontFamily: font.bold,
    fontSize: 11,
    color: colors.white,
  },
  pressed: {
    opacity: 0.6,
  },
});
