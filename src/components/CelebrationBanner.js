import React, { useEffect, useRef } from "react";
import { Animated, View, Text, Pressable, StyleSheet } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { colors, font, gradients, shadow, space } from "../utils/theme";
import { formatAmountShort, getFirstPrize, shortDrawName } from "../utils/lottery";
import { useLanguage } from "../context/LanguageContext";
import { Crown, Shimmer } from "./Motion";

// Drops in at the top of Home when a poll brings in a result that wasn't on
// screen before; HomeScreen decides when to show/hide it.
export default function CelebrationBanner({ result, onOpen, onClose }) {
  const { t } = useLanguage();
  const enter = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    enter.setValue(0);
    Animated.spring(enter, { toValue: 1, friction: 6, tension: 70, useNativeDriver: true }).start();
  }, [enter, result?.id]);

  if (!result) return null;
  const first = getFirstPrize(result);
  const translateY = enter.interpolate({ inputRange: [0, 1], outputRange: [-40, 0] });

  return (
    <Animated.View style={[s.wrap, { opacity: enter, transform: [{ translateY }] }]}>
      <Shimmer width={400} />
      <Crown size={24} />
      <Pressable style={s.text} onPress={onOpen} accessibilityRole="button">
        <Text style={s.title}>{t("home.celebrateTitle")}</Text>
        <Text style={s.body} numberOfLines={1}>
          {t("home.celebrateBody", {
            draw: shortDrawName(result.name),
            amount: first ? formatAmountShort(first.prize_amount) : "",
          })}
        </Text>
      </Pressable>
      <Pressable onPress={onOpen} style={s.open} accessibilityRole="button">
        <Text style={s.openText}>{t("home.celebrateOpen")}</Text>
      </Pressable>
      <Pressable onPress={onClose} hitSlop={10} style={s.close} accessibilityLabel={t("common.close")}>
        <Feather name="x" size={16} color={colors.brandInk} />
      </Pressable>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    paddingLeft: 6,
    marginBottom: space.lg,
    borderRadius: 18,
    backgroundColor: colors.goldBright,
    experimental_backgroundImage: gradients.gold,
    boxShadow: shadow.gold,
    overflow: "hidden",
  },
  text: { flex: 1, minWidth: 0, marginLeft: 4 },
  title: { fontFamily: font.extrabold, fontSize: 14, color: colors.brandInk },
  body: { fontFamily: font.semibold, fontSize: 12, color: "rgba(3,31,21,0.75)", marginTop: 1 },
  open: {
    backgroundColor: colors.brandDeep,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    marginLeft: 8,
  },
  openText: { fontFamily: font.bold, fontSize: 12, color: colors.goldBright },
  close: { padding: 4, marginLeft: 6 },
});
