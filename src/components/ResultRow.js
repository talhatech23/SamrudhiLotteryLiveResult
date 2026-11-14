import React from "react";
import { Pressable, View, Text, StyleSheet } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { colors, font, nums, space } from "../utils/theme";
import {
  formatAmount,
  formatShortDate,
  getFirstPrize,
  parseApiDate,
  parsePrizeNumbers,
} from "../utils/lottery";
import { useLanguage } from "../context/LanguageContext";

export default function ResultRow({ result, onPress, isLast }) {
  const { language, t } = useLanguage();
  const date = formatShortDate(parseApiDate(result.created_at), language);
  const firstPrize = getFirstPrize(result);
  const { numbers, district } = firstPrize
    ? parsePrizeNumbers(firstPrize.result_number)
    : { numbers: [], district: null };
  const summary = firstPrize
    ? `${t("resultRow.firstPrize", { amount: formatAmount(firstPrize.prize_amount) })}${district ? ` · ${district}` : ""}`
    : t("resultRow.prizeTiers", { n: result.prizes?.length || 0 });

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        s.row,
        isLast && s.rowLast,
        pressed && s.pressed,
      ]}
    >
      <View style={[s.marker, result.slug === "bumper" && s.markerBumper]} />

      <View style={s.middle}>
        <Text style={s.title} numberOfLines={1}>
          {result.name} <Text style={s.date}>{date}</Text>
        </Text>
        {numbers.length > 0 && <Text style={s.number}>{numbers[0]}</Text>}
        <Text style={s.summary} numberOfLines={1}>
          {summary}
        </Text>
      </View>

      <Feather name="chevron-right" size={20} color={colors.placeholder} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: space.xl,
    paddingVertical: space.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  pressed: {
    backgroundColor: colors.cardAlt,
  },
  marker: {
    width: 8,
    height: 38,
    borderRadius: 5,
    backgroundColor: colors.primary,
    opacity: 0.75,
  },
  markerBumper: {
    backgroundColor: colors.gold,
  },
  middle: {
    flex: 1,
    minWidth: 0,
    marginHorizontal: space.md,
  },
  title: {
    fontFamily: font.bold,
    fontSize: 14.5,
    color: colors.text,
  },
  date: {
    fontFamily: font.regular,
    fontSize: 12,
    color: colors.muted,
  },
  number: {
    fontFamily: font.bold,
    fontSize: 14,
    letterSpacing: 0.6,
    color: colors.text,
    marginTop: 3,
    ...nums,
  },
  summary: {
    fontFamily: font.regular,
    fontSize: 11.5,
    color: colors.muted,
    marginTop: 2,
  },
});
