import React, { useState } from "react";
import { View, Text, Pressable, Modal, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import { colors, font, space, radius } from "../utils/theme";
import { getDateNames } from "../i18n/dateNames";
import { useLanguage } from "../context/LanguageContext";

function buildGrid(year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  return cells;
}

function sameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export default function CalendarModal({
  visible,
  date,
  onSelect,
  onClose,
  minDate,
  maxDate,
}) {
  const { language, t } = useLanguage();
  const names = getDateNames(language);
  const insets = useSafeAreaInsets();
  const initial = date || new Date();
  const [cursor, setCursor] = useState(
    new Date(initial.getFullYear(), initial.getMonth(), 1)
  );

  const today = new Date();
  const cells = buildGrid(cursor.getFullYear(), cursor.getMonth());

  const changeMonth = (delta) => {
    setCursor((c) => new Date(c.getFullYear(), c.getMonth() + delta, 1));
  };

  const isDisabled = (day) => {
    const d = new Date(cursor.getFullYear(), cursor.getMonth(), day);
    if (minDate && d < minDate) return true;
    if (maxDate && d > maxDate) return true;
    return false;
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={s.fill}>
        <Pressable
          style={s.scrim}
          onPress={onClose}
          accessibilityLabel={t("calendar.close")}
        />
        <View style={[s.sheet, { paddingBottom: insets.bottom + space.xl }]}>
          <View style={s.grab} />

          <View style={s.header}>
            <Pressable
              onPress={() => changeMonth(-1)}
              style={s.navBtn}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={t("calendar.prevMonth")}
            >
              <Feather name="chevron-left" size={20} color={colors.primary} />
            </Pressable>

            <Text style={s.monthLabel}>
              {names.months[cursor.getMonth()]} {cursor.getFullYear()}
            </Text>

            <Pressable
              onPress={() => changeMonth(1)}
              style={s.navBtn}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={t("calendar.nextMonth")}
            >
              <Feather name="chevron-right" size={20} color={colors.primary} />
            </Pressable>
          </View>

          <View style={s.weekRow}>
            {names.weekdaysShort.map((w, i) => (
              <Text key={i} style={s.weekLabel} numberOfLines={1}>
                {w}
              </Text>
            ))}
          </View>

          <View style={s.grid}>
            {cells.map((day, i) => {
              if (day === null) return <View key={i} style={s.cell} />;

              const cellDate = new Date(
                cursor.getFullYear(),
                cursor.getMonth(),
                day
              );
              const selected = date && sameDay(cellDate, date);
              const isToday = sameDay(cellDate, today);
              const disabled = isDisabled(day);

              return (
                <Pressable
                  key={i}
                  style={s.cell}
                  disabled={disabled}
                  onPress={() => onSelect(cellDate)}
                  accessibilityRole="button"
                  accessibilityLabel={`${names.months[cursor.getMonth()]} ${day}, ${cursor.getFullYear()}`}
                  accessibilityState={{ selected, disabled }}
                >
                  <View
                    style={[
                      s.dayCircle,
                      isToday && s.dayToday,
                      selected && s.daySelected,
                    ]}
                  >
                    <Text
                      style={[
                        s.dayText,
                        isToday && s.dayTextToday,
                        selected && s.dayTextSelected,
                        disabled && s.dayTextDisabled,
                      ]}
                    >
                      {day}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            onPress={() => onSelect(today)}
            style={({ pressed }) => [s.todayBtn, pressed && s.pressed]}
            accessibilityRole="button"
            accessibilityLabel={t("calendar.today")}
          >
            <Text style={s.todayBtnText}>{t("calendar.today")}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  fill: {
    flex: 1,
    justifyContent: "flex-end",
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: space.md,
  },
  navBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primarySoft,
  },
  monthLabel: {
    fontFamily: font.bold,
    fontSize: 15,
    color: colors.text,
  },
  weekRow: {
    flexDirection: "row",
    marginBottom: space.xs,
  },
  weekLabel: {
    flex: 1,
    textAlign: "center",
    fontFamily: font.semibold,
    fontSize: 12,
    color: colors.muted,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  dayCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  dayToday: {
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  daySelected: {
    backgroundColor: colors.primary,
  },
  dayText: {
    fontFamily: font.medium,
    fontSize: 14,
    color: colors.text,
  },
  dayTextToday: {
    fontFamily: font.semibold,
    color: colors.primary,
  },
  dayTextSelected: {
    fontFamily: font.bold,
    color: colors.white,
  },
  dayTextDisabled: {
    color: colors.placeholder,
  },
  todayBtn: {
    alignSelf: "center",
    marginTop: space.lg,
    paddingVertical: 10,
    paddingHorizontal: space.xl,
  },
  todayBtnText: {
    fontFamily: font.semibold,
    fontSize: 13.5,
    color: colors.primary,
  },
  pressed: {
    opacity: 0.6,
  },
});
