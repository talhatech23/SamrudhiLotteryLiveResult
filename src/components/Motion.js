import React, { useEffect, useRef } from "react";
import { Animated, Easing, View, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors, font, gradients, shadow } from "../utils/theme";

// Small looping animation primitives shared by the live/new-result UI.
// Everything runs on the native driver (opacity/transform only).

function useLoop(make, deps = []) {
  const value = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(make(value));
    loop.start();
    return () => loop.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return value;
}

// Fades its children in and out — used for NEW / LIVE badges.
export function Blink({ children, active = true, duration = 650, style }) {
  const v = useLoop(
    (val) =>
      Animated.sequence([
        Animated.timing(val, { toValue: 1, duration, useNativeDriver: true }),
        Animated.timing(val, { toValue: 0, duration, useNativeDriver: true }),
      ]),
    [duration],
  );
  if (!active) return <View style={style}>{children}</View>;
  const opacity = v.interpolate({ inputRange: [0, 1], outputRange: [1, 0.25] });
  return <Animated.View style={[style, { opacity }]}>{children}</Animated.View>;
}

// Red "on air" dot with an expanding halo ring.
export function LiveDot({ size = 8, color = colors.live }) {
  const v = useLoop((val) =>
    Animated.timing(val, {
      toValue: 1,
      duration: 1300,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }),
  );
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [1, 2.8] });
  const opacity = v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] });
  const dot = { width: size, height: size, borderRadius: size / 2, backgroundColor: color };
  return (
    <View style={{ width: size, height: size }}>
      <Animated.View style={[StyleSheet.absoluteFill, dot, { opacity, transform: [{ scale }] }]} />
      <View style={dot} />
    </View>
  );
}

export function LiveBadge({ label = "LIVE", style }) {
  return (
    <View style={[m.live, style]}>
      <LiveDot size={7} color={colors.white} />
      <Text style={m.liveText}>{label}</Text>
    </View>
  );
}

export function NewBadge({ label = "NEW", style }) {
  return (
    <Blink style={style}>
      <View style={m.newBadge}>
        <MaterialCommunityIcons name="star-four-points" size={10} color={colors.brandInk} />
        <Text style={m.newText}>{label}</Text>
      </View>
    </Blink>
  );
}

// Gold crown that floats and glows; `animate` off renders it static.
export function Crown({ size = 26, animate = true, style }) {
  const v = useLoop(
    (val) =>
      Animated.sequence([
        Animated.timing(val, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(val, {
          toValue: 0,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
  );
  const translateY = animate ? v.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }) : 0;
  const rotate = animate
    ? v.interpolate({ inputRange: [0, 1], outputRange: ["-6deg", "6deg"] })
    : "0deg";
  const glow = animate ? v.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.9] }) : 0.4;
  const box = size * 1.6;
  return (
    <Animated.View
      style={[
        { width: box, height: box, alignItems: "center", justifyContent: "center" },
        { transform: [{ translateY }, { rotate }] },
        style,
      ]}
    >
      <Animated.View
        style={[m.crownGlow, { width: box, height: box, borderRadius: box / 2, opacity: glow }]}
      />
      <MaterialCommunityIcons name="crown" size={size} color={colors.goldBright} />
    </Animated.View>
  );
}

// A diagonal light streak sweeping across its parent — parent needs
// overflow: "hidden". Pass `width` of the parent for the travel distance.
export function Shimmer({ width = 360, active = true }) {
  const v = useLoop(
    (val) =>
      Animated.sequence([
        Animated.timing(val, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.delay(1600),
        Animated.timing(val, { toValue: 0, duration: 0, useNativeDriver: true }),
      ]),
    [width],
  );
  if (!active) return null;
  const translateX = v.interpolate({ inputRange: [0, 1], outputRange: [-160, width + 160] });
  return (
    <Animated.View pointerEvents="none" style={[m.shimmer, { transform: [{ translateX }, { skewX: "-20deg" }] }]} />
  );
}

// Three bouncing dots for prize tiers that are still being announced.
export function TypingDots({ color = colors.goldBright, size = 6 }) {
  const v = useLoop((val) =>
    Animated.timing(val, { toValue: 1, duration: 1100, easing: Easing.linear, useNativeDriver: true }),
  );
  return (
    <View style={m.dots}>
      {[0, 1, 2].map((i) => {
        const start = i * 0.2;
        const opacity = v.interpolate({
          inputRange: [0, start, start + 0.2, start + 0.4, 1],
          outputRange: [0.25, 0.25, 1, 0.25, 0.25],
        });
        return (
          <Animated.View
            key={i}
            style={{
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: color,
              marginHorizontal: 2,
              opacity,
            }}
          />
        );
      })}
    </View>
  );
}

// Gentle scale-in when a value first mounts (e.g. a newly revealed number).
export function PopIn({ children, style, delay = 0 }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(v, { toValue: 1, delay, friction: 6, tension: 80, useNativeDriver: true }).start();
  }, [v, delay]);
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] });
  return <Animated.View style={[style, { opacity: v, transform: [{ scale }] }]}>{children}</Animated.View>;
}

const m = StyleSheet.create({
  live: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.live,
    experimental_backgroundImage: gradients.live,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  liveText: {
    fontFamily: font.extrabold,
    fontSize: 10.5,
    letterSpacing: 1.2,
    color: colors.white,
    marginLeft: 6,
  },
  newBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.goldBright,
    experimental_backgroundImage: gradients.gold,
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 999,
  },
  newText: {
    fontFamily: font.extrabold,
    fontSize: 10,
    letterSpacing: 1,
    color: colors.brandInk,
    marginLeft: 3,
  },
  crownGlow: {
    position: "absolute",
    backgroundColor: "rgba(245,197,66,0.22)",
    boxShadow: shadow.gold,
  },
  shimmer: {
    position: "absolute",
    top: -40,
    bottom: -40,
    width: 70,
    backgroundColor: "rgba(255,255,255,0.10)",
  },
  dots: {
    flexDirection: "row",
    alignItems: "center",
  },
});
