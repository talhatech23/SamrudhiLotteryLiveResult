import React, { useEffect, useRef, useState } from "react";
import { View, Text, Pressable, Linking, Share, StyleSheet } from "react-native";
import {
  ScreenLayout,
  Card,
  AppButton,
  TicketRow,
  LoadingState,
  ErrorState,
  EmptyState,
  LiveHero,
  NextDrawCard,
  QuickCheckCard,
  QuickActions,
  ResultCard,
  CelebrationBanner,
} from "../components";
import { colors, font, space } from "../utils/theme";
import useResults from "../hooks/useResults";
import useTicketStatuses from "../hooks/useTicketStatuses";
import { useLanguage } from "../context/LanguageContext";
import { recordNewResults } from "../services/notificationStorage";
import { notifyNewResult, isServerPushEnabled } from "../services/pushNotifications";
import { logAnalyticsEvent } from "../services/analytics";
import { showInterstitial } from "../services/interstitialAd";
import { getDrawSchedule } from "../constants/lottery";
import { buildResultShareText, isFreshResult } from "../utils/lottery";

// Poll fast only while a draw is live or about to start (Sunday ~3 PM
// IST); the rest of the week a slow poll is plenty and saves battery/data.
const LIVE_POLL_MS = 15000;
const IDLE_POLL_MS = 120000;
const CELEBRATE_MS = 15000;
const RECENT_COUNT = 4;

function SectionTitle({ title, action, onAction }) {
  return (
    <View style={s.section}>
      <View style={s.sectionBar} />
      <Text style={s.sectionTitle}>{title}</Text>
      {!!action && (
        <Pressable onPress={onAction} hitSlop={8} accessibilityRole="button">
          <Text style={s.sectionAction}>{action}</Text>
        </Pressable>
      )}
    </View>
  );
}

// Which result a poll just "brought in": one we've never seen, or one that
// was live last time and is now fully declared.
function findArrival(results, seen) {
  if (!seen) return null;
  return (
    results.find((r) => !seen.has(r.id)) ||
    results.find((r) => seen.get(r.id) === true && !r.is_live) ||
    null
  );
}

export default function HomeScreen({ navigation }) {
  const { language, t } = useLanguage();
  const [fastPoll, setFastPoll] = useState(() => getDrawSchedule().inDrawWindow);
  const { results, loading, error, refetch, refresh } = useResults(
    { limit: RECENT_COUNT + 1 },
    { pollMs: fastPoll ? LIVE_POLL_MS : IDLE_POLL_MS },
  );
  const { tickets, loading: ticketsLoading } = useTicketStatuses();
  const [refreshing, setRefreshing] = useState(false);
  const [celebrate, setCelebrate] = useState(null);
  const seenRef = useRef(null); // Map<id, wasLive> of results already on screen

  // A live draw always leads; otherwise the newest result in API order.
  const hero = results.find((r) => r.is_live) || results[0] || null;
  const previous = results.filter((r) => r !== hero).slice(0, RECENT_COUNT);
  const recentTickets = tickets.slice(0, 3);
  const wonCount = tickets.filter((ticket) => ticket.won).length;
  // Countdown is pointless while today's result is live or just declared.
  const showCountdown = !!hero && !hero.is_live && !isFreshResult(hero);

  useEffect(() => {
    if (!results.length) return;
    setFastPoll(results.some((r) => r.is_live) || getDrawSchedule().inDrawWindow);

    const arrival = findArrival(results, seenRef.current);
    if (arrival) setCelebrate(arrival);
    seenRef.current = new Map(results.map((r) => [r.id, !!r.is_live]));

    recordNewResults(results).then((additions) => {
      // Still logged in the in-app Notifications list either way. The phone
      // notification itself comes from the server when it's configured,
      // so skip the local one to avoid showing it twice.
      if (isServerPushEnabled) return;
      additions.forEach((n) => notifyNewResult({ drawName: n.drawName, resultId: n.resultId }));
    });
  }, [results]);

  // Re-check every minute so polling speeds up on its own when the
  // Sunday draw window opens, even before anything goes live.
  useEffect(() => {
    const id = setInterval(() => {
      if (getDrawSchedule().inDrawWindow) setFastPoll(true);
    }, 60000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!celebrate) return undefined;
    const id = setTimeout(() => setCelebrate(null), CELEBRATE_MS);
    return () => clearTimeout(id);
  }, [celebrate]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const openResult = (result, source) => {
    logAnalyticsEvent("result_open", {
      result_id: String(result.id),
      source,
      is_live: !!result.is_live,
    });
    showInterstitial();
    navigation.navigate("PrizeDetail", { result });
  };

  const openPdf = (result) => {
    if (!result?.pdf_url) return;
    logAnalyticsEvent("result_pdf_open", { result_id: String(result.id) });
    showInterstitial();
    Linking.openURL(result.pdf_url);
  };

  const shareResult = (result) => {
    logAnalyticsEvent("result_share", { result_id: String(result.id), source: "home" });
    Share.share({ message: buildResultShareText(result, t, language) });
  };

  const quickActions = [
    {
      id: "check",
      label: t("home.quickCheck"),
      icon: "ticket-confirmation-outline",
      iconSet: "mci",
      tint: colors.primary,
      onPress: () => navigation.navigate("Check"),
    },
    {
      id: "results",
      label: t("home.quickResults"),
      icon: "calendar-month-outline",
      iconSet: "mci",
      tint: "#2563EB",
      onPress: () => navigation.navigate("Results"),
    },
    {
      id: "tickets",
      label: t("home.quickTickets"),
      icon: "bookmark-multiple-outline",
      iconSet: "mci",
      tint: colors.goldDeep,
      badge: wonCount ? String(wonCount) : null,
      onPress: () => navigation.navigate("Tickets"),
    },
  ];

  return (
    <ScreenLayout subtitle={t("dl.headerSubtitle")} refreshing={refreshing} onRefresh={onRefresh}>
      {loading && <LoadingState label={t("home.loadingResult")} />}

      {!loading && error && <ErrorState code={error} onRetry={refetch} />}

      {!loading && !error && !hero && (
        <>
          <NextDrawCard />
          <EmptyState
            icon="clock"
            title={t("home.noResultsTitle")}
            subtitle={t("home.noResultsSubtitle")}
          />
        </>
      )}

      {!loading && !error && hero && (
        <>
          {celebrate && (
            <CelebrationBanner
              result={celebrate}
              onOpen={() => {
                const target = results.find((r) => r.id === celebrate.id) || celebrate;
                setCelebrate(null);
                openResult(target, "home_celebrate");
              }}
              onClose={() => setCelebrate(null)}
            />
          )}

          <LiveHero
            result={hero}
            fresh={isFreshResult(hero)}
            onOpen={() => openResult(hero, "home_latest")}
            onPdf={() => openPdf(hero)}
            onShare={() => shareResult(hero)}
          />

          {showCountdown && <NextDrawCard />}

          <QuickCheckCard
            onCheck={(number) => navigation.navigate("Check", { number, autoCheck: true })}
          />

          <QuickActions items={quickActions} />

          {previous.length > 0 && (
            <>
              <SectionTitle
                title={t("home.recentResults")}
                action={t("home.seeAll")}
                onAction={() => navigation.navigate("Results")}
              />
              {previous.map((r) => (
                <ResultCard key={r.id} result={r} onPress={() => openResult(r, "home_recent")} />
              ))}
            </>
          )}

          <SectionTitle
            title={t("home.myTickets")}
            action={tickets.length ? t("home.seeAll") : null}
            onAction={() => navigation.navigate("Tickets")}
          />
          <Card rows>
            {ticketsLoading && <LoadingState label={t("home.checkingTickets")} />}
            {!ticketsLoading && recentTickets.length === 0 && (
              <EmptyState
                icon="bookmark"
                title={t("home.noTicketsTitle")}
                subtitle={t("home.noTicketsSubtitle")}
              />
            )}
            {!ticketsLoading &&
              recentTickets.map((ticket, i) => (
                <TicketRow
                  key={ticket.id}
                  ticket={ticket}
                  isLast={i === recentTickets.length - 1}
                />
              ))}
            <View style={s.cardFooter}>
              <AppButton
                label={t("home.addTicket")}
                icon="plus"
                variant="outline"
                onPress={() => navigation.navigate("Check")}
              />
            </View>
          </Card>
        </>
      )}
    </ScreenLayout>
  );
}

const s = StyleSheet.create({
  section: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: space.md,
    marginTop: space.xs,
  },
  sectionBar: {
    width: 4,
    height: 18,
    borderRadius: 2,
    backgroundColor: colors.goldBright,
    marginRight: 8,
  },
  sectionTitle: {
    flex: 1,
    fontFamily: font.extrabold,
    fontSize: 16,
    color: colors.text,
  },
  sectionAction: {
    fontFamily: font.bold,
    fontSize: 13,
    color: colors.primary,
  },
  cardFooter: {
    padding: space.lg,
  },
});
