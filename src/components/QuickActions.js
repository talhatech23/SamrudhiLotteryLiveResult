import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors, font, radius, shadow, space } from "../utils/theme";

// Replaces the old bottom tab bar: one row of big, labelled shortcuts on
// Home. items: [{ id, label, icon, iconSet?: "mci", tint, onPress, badge? }]
export default function QuickActions({ items }) {
  return (
    <View style={s.row}>
      {items.map((item, i) => {
        const Icon = item.iconSet === "mci" ? MaterialCommunityIcons : Feather;
        return (
          <Pressable
            key={item.id}
            onPress={item.onPress}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            style={({ pressed }) => [s.tile, i > 0 && s.gap, pressed && s.pressed]}
          >
            <View style={[s.iconWrap, { backgroundColor: item.tint }]}>
              <Icon name={item.icon} size={21} color={colors.white} />
              {!!item.badge && (
                <View style={s.badge}>
                  <Text style={s.badgeText}>{item.badge}</Text>
                </View>
              )}
            </View>
            <Text style={s.label} numberOfLines={2}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: "row", marginBottom: space.xl },
  tile: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderRadius: radius.lg + 2,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    boxShadow: shadow.card,
  },
  gap: { marginLeft: 10 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.97 }] },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: -5,
    right: -7,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: colors.live,
    borderWidth: 2,
    borderColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { fontFamily: font.bold, fontSize: 9.5, color: colors.white },
  label: {
    fontFamily: font.semibold,
    fontSize: 11.5,
    lineHeight: 15,
    color: colors.text,
    textAlign: "center",
    marginTop: 8,
  },
});
