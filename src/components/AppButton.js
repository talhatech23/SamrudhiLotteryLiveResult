import React from "react";
import { Pressable, Text, View, StyleSheet } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { colors, font, radius } from "../utils/theme";

export default function AppButton({
  label,
  onPress,
  variant = "primary",
  icon,
  style,
  disabled = false,
}) {
  const tint = variant === "outline" ? colors.text : colors.white;
  const variantStyle = s[variant] || s.primary;
  const pressedStyle = s[`${variant}Pressed`] || s.primaryPressed;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        s.base,
        variantStyle,
        pressed && pressedStyle,
        disabled && s.disabled,
        style,
      ]}
    >
      <View style={s.inner}>
        {!!icon && (
          <Feather name={icon} size={17} color={tint} style={s.icon} />
        )}
        <Text style={[s.label, { color: tint }]} numberOfLines={1}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  base: {
    height: 46,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  inner: {
    flexDirection: "row",
    alignItems: "center",
  },
  icon: {
    marginRight: 7,
  },
  label: {
    fontFamily: font.semibold,
    fontSize: 14,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  primaryPressed: {
    backgroundColor: colors.primaryDark,
  },
  outline: {
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  outlinePressed: {
    backgroundColor: colors.cardAlt,
  },
  danger: {
    backgroundColor: colors.red,
  },
  dangerPressed: {
    backgroundColor: colors.redDark,
  },
  disabled: {
    opacity: 0.6,
  },
});
