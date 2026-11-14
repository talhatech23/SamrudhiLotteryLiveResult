import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors, font, gradients, nums, radius, shadow, space } from "../utils/theme";
import {
  formatAmount,
  formatAmountShort,
  formatLongDate,
  formatTime,
  formatWeekday,
  getFirstPrize,
  isPrizePending,
  parseApiDate,
  parsePrizeNumbers,
  shortDrawName,
} from "../utils/lottery";
import { useLanguage } from "../context/LanguageContext";
import { Blink, Crown, LiveBadge, NewBadge, PopIn, Shimmer, TypingDots } from "./Motion";

// Short medal-style label for the compact prize strip ("2nd Prize" -> "2nd").
function tierLabel(name) {
  return String(name || "").replace(/\s*prize\s*/i, "").trim() || name;
}

// The headline card on Home: whichever draw the API lists first, shown big
// — live draws pulse, today's draw gets a crown + blinking NEW badge.
export default function LiveHero({ result, fresh, onOpen, onPdf, onShare, style }) {
  const { language, t } = useLanguage();
  const [width, setWidth] = useState(360);
  const live = !!result.is_live;
  const date = parseApiDate(result.created_at);
  const updated = parseApiDate(result.updated_at);
  const first = getFirstPrize(result);
  const firstPending = !first || isPrizePending(first);
  const { numbers, district } = first ? parsePrizeNumbers(first.result_number) : { numbers: [] };
  const ladder = (result.prizes || [])
    .filter((p) => p !== first && !/cons/i.test(p.prize_name))
    .slice(0, 3);

  return (
    <View style={[s.card, style]} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <View style={s.orbA} />
      <View style={s.orbB} />
      <Shimmer width={width} active={fresh} />

      {/* top line: status + badges */}
      <View style={s.topRow}>
        {live ? (
          <LiveBadge label={t("home.liveBadge")} />
        ) : (
          <View style={s.declared}>
            <Feather name="check-circle" size={12} color={colors.goldLight} />
            <Text style={s.declaredText}>
              {t("home.declared")} · {updated ? formatTime(updated) : ""}
            </Text>
          </View>
        )}
        <View style={s.flex} />
        {fresh && <NewBadge label={t("home.newBadge")} />}
      </View>

      {/* title */}
      <View style={s.titleRow}>
        {fresh && <Crown size={30} style={s.crown} />}
        <View style={s.flex}>
          <Text style={s.eyebrow}>{t("dl.latestResult")}</Text>
          <Text style={s.drawName} numberOfLines={1} adjustsFontSizeToFit>
            {shortDrawName(result.name)}
          </Text>
          <Text style={s.drawDate} numberOfLines={1}>
            {formatWeekday(date, language)} · {formatLongDate(date, language)}
          </Text>
        </View>
      </View>

      {live && (
        <View style={s.liveStrip}>
          <Blink duration={800}>
            <MaterialCommunityIcons name="broadcast" size={16} color={colors.goldBright} />
          </Blink>
          <View style={s.flex}>
            <Text style={s.liveTitle}>{t("home.liveTitle")}</Text>
            <Text style={s.liveHint}>{t("home.liveHint")}</Text>
          </View>
        </View>
      )}

      {/* 1st prize ticket */}
      <View style={s.prizeBlock}>
        <Text style={s.prizeLabel}>{t("home.firstPrizeLabel")}</Text>
        <Text style={s.prizeAmount} adjustsFontSizeToFit numberOfLines={1}>
          {first ? formatAmountShort(first.prize_amount) : "—"}
        </Text>

        <View style={s.ticket}>
          <View style={[s.notch, s.notchL]} />
          <View style={[s.notch, s.notchR]} />
          {firstPending ? (
            <View style={s.pending}>
              <TypingDots color={colors.brand} size={8} />
              <Text style={s.pendingText}>{t("home.announcing")}</Text>
            </View>
          ) : (
            <PopIn key={numbers[0]}>
              <Text style={s.ticketLabel}>{t("home.winner")}</Text>
              <Text style={s.ticketNumber} adjustsFontSizeToFit numberOfLines={1}>
                {numbers[0]}
              </Text>
            </PopIn>
          )}
        </View>

        {!firstPending && (!!district || !!first?.agent_name) && (
          <View style={s.metaRow}>
            {!!district && (
              <View style={s.metaChip}>
                <Feather name="map-pin" size={11} color={colors.goldLight} />
                <Text style={s.metaText}>{district}</Text>
              </View>
            )}
            {!!first?.agent_name && (
              <View style={s.metaChip}>
                <Feather name="user" size={11} color={colors.goldLight} />
                <Text style={s.metaText} numberOfLines={1}>
                  {first.agent_name}
                  {first.agency_number ? ` (${first.agency_number})` : ""}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>

      {/* 2nd / 3rd / 4th at a glance */}
      {ladder.length > 0 && (
        <View style={s.ladder}>
          {ladder.map((p, i) => {
            const pending = isPrizePending(p);
            const parsed = parsePrizeNumbers(p.result_number);
            const single = parsed.numbers.length === 1;
            return (
              <View key={p.prize_name} style={[s.rung, i > 0 && s.rungGap]}>
                <Text style={s.rungTier}>{tierLabel(p.prize_name)}</Text>
                <Text style={s.rungAmount} numberOfLines={1} adjustsFontSizeToFit>
                  {formatAmountShort(p.prize_amount)}
                </Text>
                {pending ? (
                  <TypingDots size={5} />
                ) : (
                  <Text style={s.rungNumber} numberOfLines={1} adjustsFontSizeToFit>
                    {single ? parsed.numbers[0] : t("home.numbersShort", { n: parsed.numbers.length })}
                  </Text>
                )}
              </View>
            );
          })}
        </View>
      )}

      {/* pushes the buttons down when the carousel stretches cards to equal height */}
      <View style={s.flex} />

      <View style={s.actions}>
        <Pressable
          onPress={onOpen}
          accessibilityRole="button"
          style={({ pressed }) => [s.primary, pressed && s.pressed]}
        >
          <MaterialCommunityIcons name="trophy-variant" size={17} color={colors.brandInk} />
          <Text style={s.primaryText}>{t("home.viewAll")}</Text>
        </Pressable>
        {result.pdf_url && onPdf ? (
          <Pressable
            onPress={onPdf}
            accessibilityRole="button"
            accessibilityLabel={t("home.quickPdf")}
            style={({ pressed }) => [s.secondary, pressed && s.pressed]}
          >
            <Feather name="file-text" size={17} color={colors.white} />
            <Text style={s.secondaryText}>{t("home.pdf")}</Text>
          </Pressable>
        ) : (
          !!onShare &&
          !firstPending && (
            <Pressable
              onPress={onShare}
              accessibilityRole="button"
              accessibilityLabel={t("dl.share")}
              style={({ pressed }) => [s.secondary, pressed && s.pressed]}
            >
              <Feather name="share-2" size={17} color={colors.white} />
              <Text style={s.secondaryText} numberOfLines={1}>
                {t("dl.share")}
              </Text>
            </Pressable>
          )
        )}
      </View>

      {!!first && !firstPending && (
        <Text style={s.fullAmount}>
          {t("home.firstPrizeLabel")} {formatAmount(first.prize_amount)}
        </Text>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  card: {
    backgroundColor: colors.brandDeep,
    experimental_backgroundImage: gradients.hero,
    borderRadius: 24,
    padding: space.xl + 2,
    marginBottom: space.xl,
    overflow: "hidden",
    boxShadow: shadow.hero,
    borderWidth: 1,
    borderColor: "rgba(245,197,66,0.28)",
  },
  orbA: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    top: -90,
    right: -70,
    backgroundColor: "rgba(245,197,66,0.10)",
  },
  orbB: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    bottom: -60,
    left: -50,
    backgroundColor: "rgba(255,255,255,0.05)",
  },

  topRow: { flexDirection: "row", alignItems: "center" },
  declared: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  declaredText: {
    fontFamily: font.semibold,
    fontSize: 11,
    color: colors.goldLight,
    marginLeft: 5,
  },

  titleRow: { flexDirection: "row", alignItems: "center", marginTop: space.lg },
  crown: { marginRight: 8, marginLeft: -6 },
  eyebrow: {
    fontFamily: font.bold,
    fontSize: 10.5,
    letterSpacing: 1.6,
    color: colors.goldLight,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  drawName: {
    fontFamily: font.extrabold,
    fontSize: 24,
    color: colors.white,
    letterSpacing: 0.2,
  },
  drawDate: {
    fontFamily: font.medium,
    fontSize: 12.5,
    color: "rgba(255,255,255,0.72)",
    marginTop: 2,
  },

  liveStrip: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: space.lg,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: colors.liveSoft,
    borderWidth: 1,
    borderColor: "rgba(255,59,48,0.35)",
  },
  liveTitle: { fontFamily: font.bold, fontSize: 13, color: colors.white, marginLeft: 10 },
  liveHint: {
    fontFamily: font.regular,
    fontSize: 11.5,
    color: "rgba(255,255,255,0.7)",
    marginLeft: 10,
    marginTop: 1,
  },

  prizeBlock: { alignItems: "center", marginTop: space.xl },
  prizeLabel: {
    fontFamily: font.bold,
    fontSize: 11,
    letterSpacing: 2.5,
    color: "rgba(255,255,255,0.65)",
  },
  prizeAmount: {
    fontFamily: font.extrabold,
    fontSize: 34,
    color: colors.goldBright,
    marginTop: 2,
    textShadowColor: "rgba(245,197,66,0.45)",
    textShadowRadius: 14,
    ...nums,
  },

  ticket: {
    alignSelf: "stretch",
    alignItems: "center",
    marginTop: space.lg,
    paddingVertical: 14,
    paddingHorizontal: 26,
    borderRadius: radius.lg,
    backgroundColor: colors.goldLight,
    experimental_backgroundImage: gradients.gold,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "rgba(3,31,21,0.25)",
    overflow: "hidden",
  },
  notch: {
    position: "absolute",
    top: "50%",
    width: 22,
    height: 22,
    marginTop: -11,
    borderRadius: 11,
    backgroundColor: colors.brandDeep,
  },
  notchL: { left: -11 },
  notchR: { right: -11 },
  ticketLabel: {
    fontFamily: font.bold,
    fontSize: 10,
    letterSpacing: 1.6,
    color: "rgba(3,31,21,0.6)",
    textAlign: "center",
  },
  ticketNumber: {
    fontFamily: font.extrabold,
    fontSize: 34,
    letterSpacing: 3,
    color: colors.brandInk,
    textAlign: "center",
    marginTop: 2,
    ...nums,
  },
  pending: { alignItems: "center", paddingVertical: 10 },
  pendingText: {
    fontFamily: font.bold,
    fontSize: 13,
    color: colors.brandInk,
    marginTop: 8,
  },

  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: space.md,
  },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    maxWidth: "100%",
    backgroundColor: colors.glass,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    margin: 3,
  },
  metaText: {
    fontFamily: font.semibold,
    fontSize: 11.5,
    color: colors.white,
    marginLeft: 5,
    flexShrink: 1,
  },

  ladder: { flexDirection: "row", marginTop: space.xl },
  rung: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: radius.md,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  rungGap: { marginLeft: 8 },
  rungTier: {
    fontFamily: font.bold,
    fontSize: 10.5,
    letterSpacing: 1,
    color: colors.goldLight,
    textTransform: "uppercase",
  },
  rungAmount: {
    fontFamily: font.extrabold,
    fontSize: 14,
    color: colors.white,
    marginTop: 3,
    marginBottom: 4,
    ...nums,
  },
  rungNumber: {
    fontFamily: font.semibold,
    fontSize: 11.5,
    color: "rgba(255,255,255,0.75)",
    ...nums,
  },

  actions: { flexDirection: "row", marginTop: space.xl },
  primary: {
    flex: 1,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: colors.goldBright,
    experimental_backgroundImage: gradients.gold,
  },
  primaryText: {
    fontFamily: font.extrabold,
    fontSize: 14,
    color: colors.brandInk,
    marginLeft: 7,
  },
  secondary: {
    minWidth: 96,
    paddingHorizontal: 12,
    height: 48,
    marginLeft: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  secondaryText: {
    fontFamily: font.bold,
    fontSize: 14,
    color: colors.white,
    marginLeft: 6,
  },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
  fullAmount: {
    fontFamily: font.medium,
    fontSize: 11,
    color: "rgba(255,255,255,0.5)",
    textAlign: "center",
    marginTop: space.md,
    ...nums,
  },
});
