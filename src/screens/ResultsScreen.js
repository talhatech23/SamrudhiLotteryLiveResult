import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import {
  ScreenLayout,
  ResultCard,
  CalendarModal,
  AppButton,
  LoadingState,
  ErrorState,
  EmptyState,
} from "../components";
import { colors, font, space, radius } from "../utils/theme";
import { formatLongDate, formatWeekday, parseApiDate, toDateParam } from "../utils/lottery";
import { getDateNames } from "../i18n/dateNames";
import { isDrawDay } from "../constants/lottery";
import useResults from "../hooks/useResults";
import { useLanguage } from "../context/LanguageContext";
import { logAnalyticsEvent } from "../services/analytics";

const PAGE_SIZE = 15;

// Splits an already date-sorted list into [{ key, title, items }] by month.
function groupByMonth(results, language) {
  const names = getDateNames(language);
  const groups = [];
  for (const r of results) {
    const d = parseApiDate(r.created_at);
    const key = d ? `${d.getFullYear()}-${d.getMonth()}` : "unknown";
    let group = groups[groups.length - 1];
    if (!group || group.key !== key) {
      group = { key, title: d ? `${names.months[d.getMonth()]} ${d.getFullYear()}` : "", items: [] };
      groups.push(group);
    }
    group.items.push(r);
  }
  return groups;
}

export default function ResultsScreen({ navigation }) {
  const { language, t } = useLanguage();
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(null); // null = show every draw
  const [calendarOpen, setCalendarOpen] = useState(false);

  const dateParam = selectedDate ? toDateParam(selectedDate) : null;
  const all = useResults({ limit: PAGE_SIZE });
  const byDate = useResults(
    { from: dateParam, to: dateParam, limit: 5 },
    { enabled: !!selectedDate },
  );
  const state = selectedDate ? byDate : all;

  const open = (result) => {
    logAnalyticsEvent("result_open", {
      result_id: String(result.id),
      source: selectedDate ? "results_date" : "results",
      is_live: !!result.is_live,
    });
    navigation.navigate("PrizeDetail", { result });
  };

  const renderBody = () => {
    if (state.loading) return <LoadingState label={t("results.loading")} />;
    if (state.error) return <ErrorState code={state.error} onRetry={state.refetch} />;
    if (state.results.length === 0) {
      return (
        <EmptyState
          icon="calendar"
          title={selectedDate ? t("results.noResultForDate") : t("results.noResults")}
        />
      );
    }
    if (selectedDate) {
      return state.results.map((r) => <ResultCard key={r.id} result={r} onPress={() => open(r)} />);
    }
    return (
      <>
        {groupByMonth(state.results, language).map((group) => (
          <View key={group.key} style={s.group}>
            <Text style={s.groupTitle}>{group.title}</Text>
            {group.items.map((r) => (
              <ResultCard key={r.id} result={r} onPress={() => open(r)} />
            ))}
          </View>
        ))}
        {state.meta?.has_next && (
          <AppButton
            label={state.loadingMore ? t("common.loading") : t("dl.loadMore")}
            icon="chevron-down"
            variant="outline"
            disabled={state.loadingMore}
            onPress={state.loadMore}
          />
        )}
      </>
    );
  };

  return (
    <ScreenLayout title={t("results.title")} subtitle={t("results.subtitle")}>
      <View style={s.bar}>
        <Pressable
          style={({ pressed }) => [s.dateBtn, selectedDate && s.dateBtnActive, pressed && s.pressed]}
          accessibilityRole="button"
          accessibilityLabel={t("dl.pickDate")}
          onPress={() => setCalendarOpen(true)}
        >
          <Feather
            name="calendar"
            size={18}
            color={selectedDate ? colors.white : colors.primary}
          />
          <Text style={[s.dateText, selectedDate && s.dateTextActive]} numberOfLines={1}>
            {selectedDate
              ? `${formatWeekday(selectedDate, language)}, ${formatLongDate(selectedDate, language)}`
              : t("dl.pickDate")}
          </Text>
          {!selectedDate && <Feather name="chevron-down" size={16} color={colors.muted} />}
        </Pressable>

        {selectedDate ? (
          <Pressable
            style={({ pressed }) => [s.clearBtn, pressed && s.pressed]}
            accessibilityRole="button"
            accessibilityLabel={t("dl.showAll")}
            onPress={() => setSelectedDate(null)}
          >
            <Feather name="x" size={16} color={colors.primary} />
            <Text style={s.clearText}>{t("dl.showAll")}</Text>
          </Pressable>
        ) : (
          !!all.meta?.total && (
            <View style={s.countPill}>
              <Text style={s.countText}>{t("dl.totalDraws", { n: all.meta.total })}</Text>
            </View>
          )
        )}
      </View>

      {!!selectedDate && !isDrawDay(selectedDate) && (
        <View style={s.hint}>
          <Feather name="info" size={14} color={colors.goldText} />
          <Text style={s.hintText}>{t("dl.notDrawDay")}</Text>
        </View>
      )}

      {renderBody()}

      <CalendarModal
        visible={calendarOpen}
        date={selectedDate || today}
        maxDate={today}
        onSelect={(d) => {
          setSelectedDate(d);
          setCalendarOpen(false);
        }}
        onClose={() => setCalendarOpen(false)}
      />
    </ScreenLayout>
  );
}

const s = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: space.md,
  },
  dateBtn: {
    flex: 1,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: 13,
  },
  dateBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dateText: {
    flex: 1,
    fontFamily: font.semibold,
    fontSize: 14,
    color: colors.text,
    marginLeft: 9,
  },
  dateTextActive: { color: colors.white },
  pressed: { opacity: 0.8 },
  clearBtn: {
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 10,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  clearText: { fontFamily: font.semibold, fontSize: 13, color: colors.primary, marginLeft: 5 },
  countPill: {
    height: 48,
    justifyContent: "center",
    marginLeft: 10,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    backgroundColor: colors.goldWash,
    borderWidth: 1,
    borderColor: colors.goldBorder,
  },
  countText: { fontFamily: font.bold, fontSize: 13, color: colors.goldText },
  hint: {
    flexDirection: "row",
    alignItems: "center",
    padding: space.md,
    marginBottom: space.md,
    borderRadius: radius.md,
    backgroundColor: colors.goldWash,
  },
  hintText: {
    flex: 1,
    fontFamily: font.medium,
    fontSize: 12.5,
    color: colors.goldText,
    marginLeft: 8,
  },
  group: { marginBottom: space.sm },
  groupTitle: {
    fontFamily: font.bold,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.muted,
    marginTop: space.sm,
    marginBottom: space.sm,
    marginLeft: 2,
  },
});
