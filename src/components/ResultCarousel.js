import React, { useEffect, useRef, useState } from "react";
import { Animated, View, Text, useWindowDimensions, StyleSheet } from "react-native";
import { colors, font, space } from "../utils/theme";
import { isFreshResult } from "../utils/lottery";
import LiveHero from "./LiveHero";

const GAP = 10;
const PEEK = 22; // how much of the next card shows at the edge
const AUTO_MS = 5000;
const RESUME_MS = 8000; // wait this long after a manual swipe before auto-sliding again

// Swipeable row of LiveHero cards. Inactive cards sit slightly smaller and
// dimmer; it auto-advances until the user swipes, then resumes after a pause.
// `sidePadding` must match the parent ScrollView's horizontal padding so the
// carousel can bleed to the screen edges.
export default function ResultCarousel({ results, sidePadding, onOpen, onPdf }) {
  const { width: screenW } = useWindowDimensions();
  const cardW = screenW - sidePadding * 2 - PEEK;
  const step = cardW + GAP;
  const listRef = useRef(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const pausedUntil = useRef(0);
  const now = new Date();

  // Jump back to the first card when the lead result changes (e.g. a draw goes live).
  const leadId = results[0]?.id;
  useEffect(() => {
    indexRef.current = 0;
    setIndex(0);
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  }, [leadId]);

  useEffect(() => {
    if (results.length < 2) return undefined;
    const id = setInterval(() => {
      if (Date.now() < pausedUntil.current) return;
      const next = (indexRef.current + 1) % results.length;
      listRef.current?.scrollToOffset({ offset: next * step, animated: true });
      indexRef.current = next;
      setIndex(next);
    }, AUTO_MS);
    return () => clearInterval(id);
  }, [results.length, step]);

  const onSettle = (e) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / step);
    const clamped = Math.max(0, Math.min(results.length - 1, i));
    indexRef.current = clamped;
    setIndex(clamped);
  };

  return (
    <View style={[s.wrap, { marginHorizontal: -sidePadding }]}>
      <Animated.FlatList
        ref={listRef}
        data={results}
        keyExtractor={(r) => String(r.id)}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={step}
        decelerationRate="fast"
        disableIntervalMomentum
        contentContainerStyle={{ paddingHorizontal: sidePadding }}
        onScrollBeginDrag={() => {
          pausedUntil.current = Date.now() + RESUME_MS;
        }}
        onMomentumScrollEnd={onSettle}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
          useNativeDriver: true,
        })}
        scrollEventThrottle={16}
        getItemLayout={(_, i) => ({ length: step, offset: step * i, index: i })}
        renderItem={({ item, index: i }) => {
          const range = [(i - 1) * step, i * step, (i + 1) * step];
          const scale = scrollX.interpolate({
            inputRange: range,
            outputRange: [0.94, 1, 0.94],
            extrapolate: "clamp",
          });
          const opacity = scrollX.interpolate({
            inputRange: range,
            outputRange: [0.6, 1, 0.6],
            extrapolate: "clamp",
          });
          return (
            <Animated.View
              style={[
                { flex: 1, width: cardW, marginRight: i === results.length - 1 ? 0 : GAP },
                { opacity, transform: [{ scale }] },
              ]}
            >
              <LiveHero
                result={item}
                fresh={isFreshResult(item, now)}
                onOpen={() => onOpen(item)}
                onPdf={() => onPdf(item)}
                style={s.card}
              />
            </Animated.View>
          );
        }}
      />

      {results.length > 1 && (
        <View style={s.footer}>
          <View style={s.dots}>
            {results.map((r, i) => (
              <View
                key={r.id}
                style={[s.dot, i === index && s.dotActive, r.is_live && s.dotLive]}
              />
            ))}
          </View>
          <Text style={s.counter}>
            {index + 1} / {results.length}
          </Text>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { marginBottom: space.xl },
  card: { flex: 1, marginBottom: 0 },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: space.md,
  },
  dots: { flexDirection: "row", alignItems: "center" },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginHorizontal: 3,
    backgroundColor: colors.goldDeep,
    opacity: 0.35,
  },
  dotActive: { width: 24, opacity: 1 },
  dotLive: { backgroundColor: colors.live },
  counter: {
    position: "absolute",
    right: 16,
    fontFamily: font.bold,
    fontSize: 11.5,
    color: colors.muted,
  },
});
