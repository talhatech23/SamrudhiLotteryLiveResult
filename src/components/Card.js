import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { colors, font, space, radius } from "../utils/theme";
export default function Card({
  title,
  action,
  onAction,
  note,
  rows,
  children,
  style,
}) {
  return (
    <View style={[s.card, style]}>
      {!!title && (
        <View style={s.head}>
          <Text style={s.title}>{title}</Text>
          {!!action && (
            <Pressable
              onPress={onAction}
              hitSlop={8}
              accessibilityRole="button"
            >
              <Text style={s.action}>{action}</Text>
            </Pressable>
          )}
          {!action && !!note && <Text style={s.note}>{note}</Text>}
        </View>
      )}
      <View style={rows ? null : s.body}>{children}</View>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    marginBottom: space.md,
    overflow: "hidden",
  },
  body: {
    padding: space.xl,
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: space.xl,
    paddingVertical: space.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  title: {
    fontFamily: font.bold,
    fontSize: 15,
    color: colors.text,
  },
  action: {
    fontFamily: font.semibold,
    fontSize: 13,
    color: colors.primary,
  },
  note: {
    fontFamily: font.regular,
    fontSize: 13,
    color: colors.muted,
  },
});
