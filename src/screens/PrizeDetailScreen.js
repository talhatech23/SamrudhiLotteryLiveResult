import React, { useEffect, useMemo, useState } from "react";
import { View, Text, TextInput, Linking, Share, StyleSheet } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import {
  ScreenLayout,
  AppButton,
  EmptyState,
  Crown,
  LiveBadge,
  NewBadge,
  PopIn,
  TypingDots,
} from "../components";
import { colors, font, gradients, nums, shadow, space, radius } from "../utils/theme";
import {
  buildResultShareText,
  cleanNumber,
  formatAmount,
  formatAmountShort,
  formatLongDate,
  formatTime,
  formatWeekday,
  isFreshResult,
  isPrizePending,
  numberMatchesQuery,
  parseApiDate,
  parsePrizeNumbers,
  shortDrawName,
} from "../utils/lottery";
import { fetchResultById } from "../services/lotteryApi";
import { useLanguage } from "../context/LanguageContext";
import { logAnalyticsEvent } from "../services/analytics";
// import { showInterstitial } from "../services/interstitialAd";

const LIVE_REFRESH_MS = 15000;

function tierMeta(prize, t) {
  const { numbers } = parsePrizeNumbers(prize.result_number);
  const hasLetters = numbers.some((n) => /[A-Z]/.test(n));
  const large = hasLetters && numbers.length <= 2;
  const count = hasLetters
    ? t("prizeDetail.numberCount", { n: numbers.length })
    : t("prizeDetail.digitCount", { n: cleanNumber(numbers[0] || "").length || 4 });
  return { numbers, large, count };
}

// Medal colours for the tiers right after 1st, emerald for the rest.
function rankColor(index) {
  return ["#C8961E", "#8A97A6", "#B06A3B"][index] || colors.primary;
}

export default function PrizeDetailScreen({ route, navigation }) {
  const { language, t } = useLanguage();
  const [result, setResult] = useState(route.params?.result);
  const [query, setQuery] = useState("");
  const active = cleanNumber(query).length >= 3;
  const date = result ? parseApiDate(result.created_at) : null;
  const updated = result ? parseApiDate(result.updated_at) : null;
  const fresh = isFreshResult(result);
  const prizes = result?.prizes || [];

  // While the draw is live, keep pulling the latest numbers for it.
  useEffect(() => {
    if (!result?.is_live) return undefined;
    const id = setInterval(() => {
      fetchResultById(result.id)
        .then((next) => next && setResult(next))
        .catch(() => {});
    }, LIVE_REFRESH_MS);
    return () => clearInterval(id);
  }, [result?.id, result?.is_live]);

  const matches = useMemo(() => {
    if (!active) return 0;
    return prizes.reduce((total, prize) => {
      const { numbers } = parsePrizeNumbers(prize.result_number);
      return total + numbers.filter((n) => numberMatchesQuery(n, query)).length;
    }, 0);
  }, [query, active, prizes]);

  const onDownloadPdf = () => {
    if (result?.pdf_url) Linking.openURL(result.pdf_url);
  };

  const onShare = () => {
    logAnalyticsEvent("result_share", { result_id: String(result.id), source: "detail" });
    Share.share({ message: buildResultShareText(result, t, language) });
  };

  if (!result) {
    return (
      <ScreenLayout onBack={() => navigation.goBack()} adPlacement="banner">
        <EmptyState icon="alert-circle" title={t("prizeDetail.notFound")} />
      </ScreenLayout>
    );
  }

  let tierIndex = -1;

  return (
    <ScreenLayout
      title={shortDrawName(result.name)}
      subtitle={t("prizeDetail.subtitle")}
      onBack={() => navigation.goBack()}
      adPlacement="banner"
    >
      <View style={s.hero}>
        <View style={s.heroOrb} />
        <View style={s.heroBadges}>
          {result.is_live ? (
            <LiveBadge label={t("home.liveBadge")} />
          ) : (
            <Text style={s.heroUpdated}>
              {updated ? t("home.updatedAt", { time: formatTime(updated) }) : ""}
            </Text>
          )}
          <View style={s.flex} />
          {fresh && <NewBadge label={t("home.newBadge")} />}
        </View>
        <View style={s.heroRow}>
          {fresh && <Crown size={28} style={s.heroCrown} />}
          <View style={s.flex}>
            <Text style={s.heading} numberOfLines={2}>
              {shortDrawName(result.name)}
            </Text>
            <Text style={s.meta}>
              {formatWeekday(date, language)} · {formatLongDate(date, language)}
            </Text>
          </View>
        </View>
      </View>

      <View style={s.search}>
        <Feather name="search" size={17} color={colors.muted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t("prizeDetail.searchPlaceholder")}
          placeholderTextColor={colors.placeholder}
          autoCapitalize="characters"
          autoCorrect={false}
          style={s.searchInput}
        />
        {active && (
          <Text style={s.searchCount}>
            {matches} {matches === 1 ? t("prizeDetail.match") : t("prizeDetail.matches")}
          </Text>
        )}
      </View>

      {prizes.map((prize) => {
        const { numbers, large, count } = tierMeta(prize, t);
        const pending = isPrizePending(prize);

        if (/1st/i.test(prize.prize_name)) {
          const { district } = parsePrizeNumbers(prize.result_number);
          const hit = active && numbers.some((n) => numberMatchesQuery(n, query));
          const details = [
            district,
            prize.agent_name && t("home.agent", { name: prize.agent_name }),
          ].filter(Boolean);
          return (
            <View key={prize.prize_name} style={[s.firstTier, hit && s.firstTierHit]}>
              <View style={s.firstHead}>
                <Crown size={20} animate={fresh} />
                <Text style={s.firstLabel}>{prize.prize_name}</Text>
              </View>
              <Text style={s.firstAmount}>{formatAmountShort(prize.prize_amount)}</Text>
              {pending ? (
                <View style={s.firstPending}>
                  <TypingDots color={colors.brandInk} size={8} />
                  <Text style={s.firstPendingText}>{t("home.announcing")}</Text>
                </View>
              ) : (
                <PopIn key={numbers[0]}>
                  <Text style={s.firstNumber} adjustsFontSizeToFit numberOfLines={1}>
                    {numbers[0]}
                  </Text>
                </PopIn>
              )}
              {!pending && details.length > 0 && (
                <Text style={s.firstMeta} numberOfLines={2}>
                  {details.join(" · ")}
                  {prize.agency_number ? ` (${prize.agency_number})` : ""}
                </Text>
              )}
              <Text style={s.firstExact}>{formatAmount(prize.prize_amount)}</Text>
            </View>
          );
        }

        tierIndex += 1;
        return (
          <View key={prize.prize_name} style={s.tier}>
            <View style={s.tierHead}>
              <View style={[s.rank, { backgroundColor: rankColor(tierIndex) }]}>
                <Text style={s.rankText}>{prize.prize_name}</Text>
              </View>
              <Text style={s.tierAmount}>{formatAmount(prize.prize_amount)}</Text>
              {pending ? (
                <TypingDots color={colors.primary} />
              ) : (
                <Text style={s.tierCount}>{count}</Text>
              )}
            </View>

            {pending && numbers.length === 0 ? (
              <Text style={s.tierPending}>{t("home.announcing")}</Text>
            ) : (
              <View style={s.numbers}>
                {numbers.map((n, i) => {
                  const hit = active && numberMatchesQuery(n, query);
                  return (
                    <View
                      key={`${n}-${i}`}
                      style={[s.chip, large && s.chipLarge, hit && s.chipHit]}
                    >
                      <Text
                        style={[
                          s.chipText,
                          large && s.chipTextLarge,
                          hit && s.chipTextHit,
                        ]}
                      >
                        {n}
                      </Text>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        );
      })}

      <View style={s.actions}>
        <AppButton
          label={t("dl.share")}
          icon="share-2"
          style={s.action}
          onPress={onShare}
        />
        {!!result.pdf_url && (
          <AppButton
            label={t("home.pdf")}
            icon="download"
            variant="outline"
            style={[s.action, s.actionGap]}
            onPress={onDownloadPdf}
          />
        )}
      </View>
    </ScreenLayout>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  actions: { flexDirection: "row", marginTop: space.xs },
  action: { flex: 1 },
  actionGap: { marginLeft: 10 },
  hero: {
    backgroundColor: colors.brandDeep,
    experimental_backgroundImage: gradients.hero,
    borderRadius: 20,
    padding: space.xl,
    marginBottom: space.md,
    overflow: "hidden",
    boxShadow: shadow.hero,
  },
  heroOrb: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    top: -80,
    right: -60,
    backgroundColor: "rgba(245,197,66,0.12)",
  },
  heroBadges: { flexDirection: "row", alignItems: "center", minHeight: 22 },
  heroUpdated: { fontFamily: font.semibold, fontSize: 11.5, color: colors.goldLight },
  heroRow: { flexDirection: "row", alignItems: "center", marginTop: space.md },
  heroCrown: { marginRight: 6, marginLeft: -6 },
  heading: {
    fontFamily: font.extrabold,
    fontSize: 21,
    color: colors.white,
  },
  meta: {
    fontFamily: font.medium,
    fontSize: 12.5,
    color: "rgba(255,255,255,0.72)",
    marginTop: 3,
  },

  search: {
    flexDirection: "row",
    alignItems: "center",
    height: 48,
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.lg,
    paddingHorizontal: space.md,
    marginBottom: space.md,
    boxShadow: shadow.card,
  },
  searchInput: {
    flex: 1,
    fontFamily: font.medium,
    fontSize: 15,
    color: colors.text,
    letterSpacing: 0.6,
    marginHorizontal: 9,
    padding: 0,
  },
  searchCount: {
    fontFamily: font.bold,
    fontSize: 11.5,
    color: colors.primary,
  },

  firstTier: {
    alignItems: "center",
    padding: space.xl,
    marginBottom: space.md,
    borderRadius: 18,
    backgroundColor: colors.goldLight,
    experimental_backgroundImage: gradients.gold,
    boxShadow: shadow.gold,
    borderWidth: 2,
    borderColor: "transparent",
  },
  firstTierHit: { borderColor: colors.brand },
  firstHead: { flexDirection: "row", alignItems: "center" },
  firstLabel: {
    fontFamily: font.extrabold,
    fontSize: 12,
    letterSpacing: 2,
    color: colors.brandInk,
    textTransform: "uppercase",
    marginLeft: 2,
  },
  firstAmount: {
    fontFamily: font.extrabold,
    fontSize: 28,
    color: colors.brandInk,
    ...nums,
  },
  firstNumber: {
    fontFamily: font.extrabold,
    fontSize: 34,
    letterSpacing: 3,
    color: colors.brandInk,
    marginTop: space.sm,
    ...nums,
  },
  firstPending: { alignItems: "center", marginTop: space.md },
  firstPendingText: {
    fontFamily: font.bold,
    fontSize: 13,
    color: colors.brandInk,
    marginTop: 6,
  },
  firstMeta: {
    fontFamily: font.semibold,
    fontSize: 12.5,
    color: "rgba(3,31,21,0.75)",
    textAlign: "center",
    marginTop: space.sm,
  },
  firstExact: {
    fontFamily: font.medium,
    fontSize: 11,
    color: "rgba(3,31,21,0.55)",
    marginTop: space.sm,
    ...nums,
  },

  tier: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    marginBottom: 10,
    overflow: "hidden",
    boxShadow: shadow.card,
  },
  tierHead: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.cardAlt,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  rank: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 7,
  },
  rankText: {
    fontFamily: font.bold,
    fontSize: 11.5,
    color: colors.white,
  },
  tierAmount: {
    flex: 1,
    fontFamily: font.extrabold,
    fontSize: 14.5,
    color: colors.text,
    marginHorizontal: 10,
    ...nums,
  },
  tierCount: {
    fontFamily: font.regular,
    fontSize: 11.5,
    color: colors.muted,
  },
  tierPending: {
    fontFamily: font.semibold,
    fontSize: 12.5,
    color: colors.muted,
    padding: space.lg,
  },

  numbers: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: space.md,
  },
  chip: {
    backgroundColor: colors.chip,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radius.sm,
    margin: 4,
  },
  chipLarge: {
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  chipHit: {
    backgroundColor: colors.goldSoft,
    borderWidth: 1.5,
    borderColor: colors.goldBorder,
  },
  chipText: {
    fontFamily: font.semibold,
    fontSize: 14,
    letterSpacing: 0.7,
    color: colors.text,
    ...nums,
  },
  chipTextLarge: {
    fontFamily: font.bold,
    fontSize: 16,
  },
  chipTextHit: {
    color: colors.goldText,
  },
});
