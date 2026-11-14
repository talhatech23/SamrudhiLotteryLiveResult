import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { colors, font, nums, space, radius } from "../utils/theme";
import { formatAmount, formatLongDate, formatSavedAgo, parseApiDate } from "../utils/lottery";
import { useLanguage } from "../context/LanguageContext";

export default function TicketRow({ ticket, isLast, onRemove }) {
  const { language, t } = useLanguage();
  const won = !!ticket.won;
  const drawLabel = ticket.match
    ? `${ticket.match.prize.prize_name} · ${formatLongDate(
        parseApiDate(ticket.match.result?.created_at),
        language,
      )}`
    : t("ticketRow.savedAgo", { when: formatSavedAgo(ticket.savedAt, language) });
  const tagText = won
    ? formatAmount(ticket.match.prize.prize_amount) || t("tickets.won")
    : t("tickets.noPrizeYet");

  return (
    <View style={[s.row, isLast && s.rowLast]}>
      <View style={s.left}>
        <Text style={s.number} numberOfLines={1}>
          {ticket.number}
        </Text>
        <Text style={s.meta} numberOfLines={1}>
          {drawLabel}
        </Text>
      </View>
      <View style={[s.tag, { backgroundColor: won ? colors.goldSoft : "#F1F3F2" }]}>
        <Text style={[s.tagText, { color: won ? colors.goldText : colors.muted }]}>
          {tagText}
        </Text>
      </View>
      {!!onRemove && (
        <Pressable
          onPress={onRemove}
          hitSlop={10}
          style={s.removeBtn}
          accessibilityRole="button"
          accessibilityLabel={`Remove ticket ${ticket.number}`}
        >
          <Feather name="x" size={16} color={colors.placeholder} />
        </Pressable>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: space.xl,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  left: {
    flex: 1,
    marginRight: space.md,
    minWidth: 0,
  },
  number: {
    fontFamily: font.bold,
    fontSize: 15,
    letterSpacing: 0.6,
    color: colors.text,
    ...nums,
  },
  meta: {
    fontFamily: font.regular,
    fontSize: 11.5,
    color: colors.muted,
    marginTop: 2,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  tagText: {
    fontFamily: font.bold,
    fontSize: 11.5,
  },
  removeBtn: {
    marginLeft: space.sm,
    padding: 4,
  },
});
