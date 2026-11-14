import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors, font, nums, radius, shadow, space } from "../utils/theme";
import { getDrawSchedule } from "../constants/lottery";
import { formatLongDate, formatTime, formatWeekday } from "../utils/lottery";
import { useLanguage } from "../context/LanguageContext";
import { LiveDot } from "./Motion";

const TICK_MS = 30000; // minute-level countdown, so a 30s tick is plenty

function Unit({ value, label }) {
  return (
    <View style={s.unit}>
      <Text style={s.unitValue}>{String(value).padStart(2, "0")}</Text>
      <Text style={s.unitLabel}>{label}</Text>
    </View>
  );
}

// Countdown to the next weekly draw. Turns into a "results being announced"
// strip during the draw window, so users know to stay on Home.
export default function NextDrawCard({ style }) {
  const { language, t } = useLanguage();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), TICK_MS);
    return () => clearInterval(id);
  }, []);

  const { draw, msUntil, isToday, started } = getDrawSchedule(now);

  if (started) {
    return (
      <View style={[s.card, s.liveCard, style]}>
        <LiveDot size={10} />
        <View style={s.liveText}>
          <Text style={s.liveTitle}>{t("dl.announcing")}</Text>
          <Text style={s.liveHint}>{t("dl.autoUpdate")}</Text>
        </View>
      </View>
    );
  }

  const totalMin = Math.max(0, Math.ceil(msUntil / 60000));
  const days = Math.floor(totalMin / 1440);
  const hours = Math.floor((totalMin % 1440) / 60);
  const mins = totalMin % 60;

  return (
    <View style={[s.card, style]}>
      <View style={s.head}>
        <View style={s.icon}>
          <MaterialCommunityIcons name="calendar-clock" size={20} color={colors.primary} />
        </View>
        <View style={s.headText}>
          <Text style={s.label}>{isToday ? t("dl.drawToday") : t("dl.nextDraw")}</Text>
          <Text style={s.when} numberOfLines={1}>
            {formatWeekday(draw, language)}, {formatLongDate(draw, language)} · {formatTime(draw)}
          </Text>
        </View>
      </View>
      <View style={s.units}>
        <Unit value={days} label={t("dl.days")} />
        <Text style={s.colon}>:</Text>
        <Unit value={hours} label={t("dl.hours")} />
        <Text style={s.colon}>:</Text>
        <Unit value={mins} label={t("dl.mins")} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg + 4,
    borderWidth: 1,
    borderColor: colors.line,
    padding: space.lg,
    marginBottom: space.xl,
    boxShadow: shadow.card,
  },
  head: { flexDirection: "row", alignItems: "center" },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  headText: { flex: 1, minWidth: 0, marginLeft: space.md },
  label: { fontFamily: font.bold, fontSize: 14.5, color: colors.text },
  when: { fontFamily: font.medium, fontSize: 12.5, color: colors.muted, marginTop: 2 },
  units: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: space.lg,
  },
  unit: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.goldWash,
    borderWidth: 1,
    borderColor: colors.goldBorder,
  },
  unitValue: { fontFamily: font.extrabold, fontSize: 24, color: colors.brandInk, ...nums },
  unitLabel: {
    fontFamily: font.semibold,
    fontSize: 11,
    color: colors.goldText,
    marginTop: 1,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  colon: {
    fontFamily: font.extrabold,
    fontSize: 20,
    color: colors.goldDeep,
    marginHorizontal: 6,
  },

  liveCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.redSoft,
    borderColor: "rgba(217,52,43,0.3)",
  },
  liveText: { flex: 1, marginLeft: space.md },
  liveTitle: { fontFamily: font.bold, fontSize: 14.5, color: colors.redDark },
  liveHint: { fontFamily: font.regular, fontSize: 12.5, color: colors.muted, marginTop: 2 },
});
