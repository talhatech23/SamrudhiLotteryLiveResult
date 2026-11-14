import React, { memo } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { colors, font, nums, radius, shadow, space } from "../utils/theme";
import {
  formatAmountShort,
  formatLongDate,
  formatWeekday,
  getFirstPrize,
  isFreshResult,
  isPrizePending,
  parseApiDate,
  parsePrizeNumbers,
} from "../utils/lottery";
import { getDateNames } from "../i18n/dateNames";
import { useLanguage } from "../context/LanguageContext";
import { Crown, LiveBadge, NewBadge, TypingDots } from "./Motion";

// Compact result tile for lists. Every draw in this app is Samrudhi, so
// the date is the headline and the 1st-prize number is the key detail.
function ResultCard({ result, onPress }) {
  const { language, t } = useLanguage();
  const date = parseApiDate(result.created_at);
  const fresh = isFreshResult(result);
  const first = getFirstPrize(result);
  const pending = !first || isPrizePending(first);
  const { numbers, district } = first ? parsePrizeNumbers(first.result_number) : { numbers: [] };
  const month = date ? getDateNames(language).monthsShort[date.getMonth()] : "";

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${formatLongDate(date, language)} ${numbers[0] || ""}`}
      style={({ pressed }) => [s.card, fresh && s.cardFresh, pressed && s.pressed]}
    >
      <View style={[s.dateBox, fresh && s.dateBoxFresh]}>
        {fresh ? (
          <Crown size={22} />
        ) : (
          <>
            <Text style={s.day}>{date ? date.getDate() : "–"}</Text>
            <Text style={s.month}>{month}</Text>
          </>
        )}
      </View>

      <View style={s.middle}>
        <View style={s.titleRow}>
          <Text style={s.title} numberOfLines={1}>
            {formatWeekday(date, language)}, {formatLongDate(date, language)}
          </Text>
          {result.is_live ? (
            <LiveBadge label={t("home.liveBadge")} style={s.badge} />
          ) : (
            fresh && <NewBadge label={t("home.newBadge")} style={s.badge} />
          )}
        </View>
        {pending ? (
          <View style={s.pending}>
            <TypingDots color={colors.primary} size={6} />
          </View>
        ) : (
          <View style={s.numberRow}>
            <Text style={s.number} numberOfLines={1}>
              {numbers[0]}
            </Text>
            {!!district && (
              <Text style={s.district} numberOfLines={1}>
                {district}
              </Text>
            )}
          </View>
        )}
      </View>

      <View style={s.right}>
        {!!first && <Text style={s.amount}>{formatAmountShort(first.prize_amount)}</Text>}
        <Feather name="chevron-right" size={18} color={colors.placeholder} />
      </View>
    </Pressable>
  );
}

export default memo(ResultCard);

const s = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: radius.lg + 2,
    borderWidth: 1,
    borderColor: colors.line,
    padding: space.md,
    marginBottom: 10,
    boxShadow: shadow.card,
  },
  cardFresh: {
    borderColor: colors.goldBorder,
    backgroundColor: "#FFFBEE",
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  dateBox: {
    width: 52,
    height: 56,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primarySoft,
  },
  dateBoxFresh: { backgroundColor: colors.brandDeep },
  day: { fontFamily: font.extrabold, fontSize: 19, color: colors.primary, ...nums },
  month: {
    fontFamily: font.semibold,
    fontSize: 10.5,
    color: colors.primary,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  middle: { flex: 1, minWidth: 0, marginHorizontal: space.md },
  titleRow: { flexDirection: "row", alignItems: "center" },
  title: { flexShrink: 1, fontFamily: font.semibold, fontSize: 13, color: colors.muted },
  badge: { marginLeft: 6 },
  numberRow: { flexDirection: "row", alignItems: "baseline", marginTop: 3 },
  number: {
    fontFamily: font.extrabold,
    fontSize: 17,
    letterSpacing: 1,
    color: colors.text,
    ...nums,
  },
  district: {
    flexShrink: 1,
    fontFamily: font.medium,
    fontSize: 11.5,
    color: colors.muted,
    marginLeft: 8,
  },
  pending: { marginTop: 8, alignItems: "flex-start" },
  right: { alignItems: "flex-end" },
  amount: {
    fontFamily: font.extrabold,
    fontSize: 13,
    color: colors.goldText,
    marginBottom: 6,
    ...nums,
  },
});
