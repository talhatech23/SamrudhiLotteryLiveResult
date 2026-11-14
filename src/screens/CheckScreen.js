import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  Share,
  StyleSheet,
} from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { ScreenLayout, Card, AppButton, ErrorState } from "../components";
import { colors, font, nums, space, radius } from "../utils/theme";
import { CHECK_SCOPE_IDS } from "../constants/appConfig";
import { fetchResults } from "../services/lotteryApi";
import { saveTicket } from "../services/ticketStorage";
import { useLanguage } from "../context/LanguageContext";
import { showInterstitial } from "../services/interstitialAd";
import { logAnalyticsEvent } from "../services/analytics";
import useResults from "../hooks/useResults";
import {
  bestMatch,
  cleanNumber,
  findTicketMatches,
  formatAmount,
  formatLongDate,
  formatShortDate,
  listAllNumbers,
  parseApiDate,
} from "../utils/lottery";
import { LOTTERY } from "../constants/lottery";

// Real recent results, used purely to suggest genuine ticket numbers while
// the user types — never fabricated.
const SUGGESTION_POOL_LIMIT = 30;
const MAX_SUGGESTIONS = 6;

// One draw a week, so scopes are "how many draws back" rather than dates.
// The whole Samrudhi history is small enough to fetch in one call.
const SCOPE_LIMITS = { latest: 1, last5: 5, all: 500 };

export default function CheckScreen({ route }) {
  const params = route?.params || {};
  const { language, t } = useLanguage();
  const CHECK_SCOPES = CHECK_SCOPE_IDS.map((id) => ({ id, label: t(`checkScopes.${id}`) }));
  const [number, setNumber] = useState(params.number || "");
  const [scope, setScope] = useState("latest");
  const [checking, setChecking] = useState(false);
  const [formError, setFormError] = useState(null);
  const [errorCode, setErrorCode] = useState(null);
  const [verdict, setVerdict] = useState(null);
  const [saveState, setSaveState] = useState("idle"); // idle | saving | saved

  const { results: suggestionPool } = useResults({ limit: SUGGESTION_POOL_LIMIT });
  const allNumbers = useMemo(() => listAllNumbers(suggestionPool), [suggestionPool]);

  const suggestions = useMemo(() => {
    const query = cleanNumber(number);
    if (query.length < 3) return [];
    const seen = new Set();
    const matches = [];
    for (const entry of allNumbers) {
      const clean = cleanNumber(entry.number);
      if (clean === query || !clean.startsWith(query)) continue;
      if (seen.has(entry.number)) continue;
      seen.add(entry.number);
      matches.push(entry);
      if (matches.length >= MAX_SUGGESTIONS) break;
    }
    return matches;
  }, [number, allNumbers]);

  const onChangeNumber = (value) => {
    setNumber(value);
    if (verdict) setVerdict(null);
  };

  const onPickSuggestion = (entry) => {
    setNumber(entry.number);
    if (verdict) setVerdict(null);
  };

  const onCheck = async (input = number) => {
    const ticket = String(input || "");
    const clean = cleanNumber(ticket);
    if (clean.length < 3) {
      setFormError(t("check.enterNumber"));
      setErrorCode(null);
      setVerdict(null);
      return;
    }
    setChecking(true);
    setFormError(null);
    setErrorCode(null);
    setVerdict(null);
    setSaveState("idle");
    try {
      const { results } = await fetchResults({ limit: SCOPE_LIMITS[scope] || 1 });
      const top = bestMatch(findTicketMatches(ticket, results));
      if (top) {
        setVerdict({
          won: true,
          number: ticket.trim().toUpperCase(),
          amount: formatAmount(top.prize.prize_amount),
          prizeName: top.prize.prize_name,
          drawName: LOTTERY.name,
          drawDate: formatLongDate(parseApiDate(top.result.created_at), language),
          district: top.district,
        });
      } else {
        setVerdict({
          won: false,
          number: ticket.trim().toUpperCase(),
        });
      }
      logAnalyticsEvent("ticket_check", {
        scope,
        won: !!top,
        result_count: results.length,
      });
      showInterstitial();
    } catch (err) {
      setErrorCode(err.code || "generic");
    } finally {
      setChecking(false);
    }
  };

  // Arriving from Home's quick-check box: run the check right away.
  const autoRan = useRef(false);
  useEffect(() => {
    if (autoRan.current) return;
    autoRan.current = true;
    if (params.autoCheck && params.number) onCheck(params.number);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSave = async () => {
    if (!verdict) return;
    setSaveState("saving");
    try {
      await saveTicket(verdict.number);
      setSaveState("saved");
      logAnalyticsEvent("ticket_save", { won: verdict.won });
    } catch {
      setSaveState("idle");
    }
  };

  const onShare = () => {
    if (!verdict) return;
    const message = verdict.won
      ? t("check.shareWonMessage", {
          amount: verdict.amount,
          number: verdict.number,
          prizeName: verdict.prizeName,
          drawName: verdict.drawName,
          drawDate: verdict.drawDate,
          districtSuffix: verdict.district ? ` · ${verdict.district}` : "",
        })
      : t("check.shareLostMessage", { number: verdict.number });
    Share.share({ message });
    logAnalyticsEvent("ticket_share", { won: verdict.won });
  };

  return (
    <ScreenLayout title={t("check.title")} subtitle={t("check.subtitle")} adPlacement="native">
      <Card>
        <Text style={s.label}>{t("check.label")}</Text>
        <View style={s.inputRow}>
          <TextInput
            value={number}
            onChangeText={onChangeNumber}
            placeholder={t("check.placeholder")}
            placeholderTextColor={colors.placeholder}
            autoCapitalize="characters"
            autoCorrect={false}
            returnKeyType="search"
            onSubmitEditing={() => onCheck()}
            style={s.input}
            accessibilityLabel={t("check.label")}
          />
        </View>

        {suggestions.length > 0 && (
          <View style={s.suggestions}>
            {suggestions.map((entry, i) => (
              <Pressable
                key={`${entry.resultId}-${entry.number}-${i}`}
                onPress={() => onPickSuggestion(entry)}
                style={({ pressed }) => [
                  s.suggestionRow,
                  i === suggestions.length - 1 && s.suggestionRowLast,
                  pressed && s.suggestionPressed,
                ]}
              >
                <Feather name="hash" size={14} color={colors.primary} style={s.suggestionIcon} />
                <View style={s.suggestionText}>
                  <Text style={s.suggestionNumber}>{entry.number}</Text>
                  <Text style={s.suggestionMeta} numberOfLines={1}>
                    {entry.prizeName} · {formatShortDate(parseApiDate(entry.drawDate), language)}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}

        <Text style={[s.label, s.labelSpaced]}>{t("check.scopeLabel")}</Text>
        <View style={s.segments}>
          {CHECK_SCOPES.map((opt) => {
            const isActive = opt.id === scope;
            return (
              <Pressable
                key={opt.id}
                onPress={() => setScope(opt.id)}
                accessibilityRole="radio"
                accessibilityState={{ selected: isActive }}
                style={[s.segment, isActive && s.segmentActive]}
              >
                <Text
                  style={[s.segmentText, isActive && s.segmentTextActive]}
                  numberOfLines={1}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <AppButton
          label={checking ? t("check.checking") : t("check.checkButton")}
          icon="search"
          onPress={() => onCheck()}
          disabled={checking}
        />
      </Card>

      {checking && (
        <View style={s.checkingWrap}>
          <ActivityIndicator color={colors.primary} />
        </View>
      )}

      {!!formError && !checking && <ErrorState message={formError} />}
      {!!errorCode && !checking && <ErrorState code={errorCode} onRetry={() => onCheck()} />}

      {!!verdict && !checking && (
        <View style={[s.verdict, verdict.won ? s.verdictWon : s.verdictMiss]}>
          <View style={[s.verdictIcon, verdict.won ? s.iconWon : s.iconMiss]}>
            <Feather
              name={verdict.won ? "check" : "minus"}
              size={26}
              color={verdict.won ? "#7A5600" : colors.muted}
            />
          </View>

          <Text style={s.verdictTitle}>
            {verdict.won ? t("check.won") : t("check.lost")}
          </Text>
          {verdict.won && <Text style={s.verdictAmount}>{verdict.amount}</Text>}
          <Text style={s.verdictNumber}>{verdict.number}</Text>
          {verdict.won ? (
            <Text style={s.verdictDetail}>
              {verdict.prizeName} · {verdict.drawName} · {verdict.drawDate}
              {verdict.district ? ` · ${verdict.district}` : ""}
            </Text>
          ) : (
            <Text style={s.verdictDetail}>
              {t("check.checkedAgainst", {
                scope: (CHECK_SCOPES.find((s2) => s2.id === scope)?.label || "").toLowerCase(),
              })}
            </Text>
          )}

          {verdict.won && (
            <View style={s.steps}>
              <Text style={s.stepsTitle}>{t("check.howToClaim")}</Text>
              {t("claimSteps").map((step, i) => (
                <View key={i} style={s.step}>
                  <View style={s.stepIndex}>
                    <Text style={s.stepIndexText}>{i + 1}</Text>
                  </View>
                  <Text style={s.stepText}>{step}</Text>
                </View>
              ))}
            </View>
          )}

          <View style={s.verdictActions}>
            <AppButton
              label={
                saveState === "saved"
                  ? t("check.saved")
                  : saveState === "saving"
                    ? t("check.saving")
                    : t("check.save")
              }
              style={s.verdictAction}
              onPress={onSave}
              disabled={saveState !== "idle"}
            />
            <AppButton
              label={t("check.share")}
              variant="outline"
              style={s.verdictAction}
              onPress={onShare}
            />
          </View>
        </View>
      )}

    </ScreenLayout>
  );
}

const s = StyleSheet.create({
  label: {
    fontFamily: font.semibold,
    fontSize: 12.5,
    color: colors.text,
    marginBottom: 7,
  },
  labelSpaced: {
    marginTop: space.lg,
  },

  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    height: 52,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
  },
  input: {
    flex: 1,
    fontFamily: font.bold,
    fontSize: 19,
    letterSpacing: 1.9,
    color: colors.text,
    padding: 0,
    ...nums,
  },
  suggestions: {
    marginTop: 8,
    backgroundColor: colors.cardAlt,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    overflow: "hidden",
  },
  suggestionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: space.md,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  suggestionRowLast: {
    borderBottomWidth: 0,
  },
  suggestionPressed: {
    backgroundColor: colors.card,
  },
  suggestionIcon: {
    marginRight: space.sm,
  },
  suggestionText: {
    flex: 1,
    minWidth: 0,
  },
  suggestionNumber: {
    fontFamily: font.bold,
    fontSize: 14,
    letterSpacing: 0.6,
    color: colors.text,
    ...nums,
  },
  suggestionMeta: {
    fontFamily: font.regular,
    fontSize: 11,
    color: colors.muted,
    marginTop: 1,
  },

  segments: {
    flexDirection: "row",
    marginBottom: space.lg,
  },
  segment: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 4,
  },
  segmentActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  segmentText: {
    fontFamily: font.semibold,
    fontSize: 12.5,
    color: colors.muted,
  },
  segmentTextActive: {
    color: colors.white,
  },

  checkingWrap: {
    alignItems: "center",
    paddingVertical: space.xl,
  },

  verdict: {
    borderRadius: radius.lg,
    paddingHorizontal: space.xl,
    paddingVertical: 22,
    alignItems: "center",
    marginBottom: space.md,
  },
  verdictWon: {
    backgroundColor: colors.goldWash,
    borderWidth: 1.5,
    borderColor: colors.goldBorder,
  },
  verdictMiss: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
  },
  verdictIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: space.md,
  },
  iconWon: {
    backgroundColor: "#F1D48A",
  },
  iconMiss: {
    backgroundColor: "#F1F3F2",
  },
  verdictTitle: {
    fontFamily: font.extrabold,
    fontSize: 19,
    color: colors.text,
    textAlign: "center",
  },
  verdictAmount: {
    fontFamily: font.extrabold,
    fontSize: 27,
    color: colors.gold,
    marginTop: 6,
    ...nums,
  },
  verdictNumber: {
    fontFamily: font.bold,
    fontSize: 15,
    letterSpacing: 0.6,
    color: colors.text,
    marginTop: 8,
    ...nums,
  },
  verdictDetail: {
    fontFamily: font.regular,
    fontSize: 13,
    color: colors.muted,
    marginTop: 4,
    textAlign: "center",
  },

  steps: {
    alignSelf: "stretch",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: space.xl,
    marginTop: space.lg,
  },
  stepsTitle: {
    fontFamily: font.bold,
    fontSize: 12.5,
    color: colors.text,
    marginBottom: 9,
  },
  step: {
    flexDirection: "row",
    marginBottom: 8,
  },
  stepIndex: {
    width: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    marginTop: 1,
  },
  stepIndexText: {
    fontFamily: font.bold,
    fontSize: 11,
    color: colors.primaryDark,
  },
  stepText: {
    flex: 1,
    fontFamily: font.regular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.text,
  },

  verdictActions: {
    flexDirection: "row",
    alignSelf: "stretch",
    marginTop: space.lg,
  },
  verdictAction: {
    flex: 1,
    marginHorizontal: 5,
  },
});
