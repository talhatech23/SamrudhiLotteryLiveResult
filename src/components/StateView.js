import React from "react";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import AppButton from "./AppButton";
import { colors, font, space } from "../utils/theme";
import { useLanguage } from "../context/LanguageContext";

export function LoadingState({ label }) {
  const { t } = useLanguage();
  return (
    <View style={s.wrap}>
      <ActivityIndicator color={colors.primary} />
      <Text style={s.label}>{label || t("common.loading")}</Text>
    </View>
  );
}

// Pass `code` (a key under translations.errors) for API-hook errors so the
// message is localized; pass `message` directly for already-resolved text.
export function ErrorState({ code, message, onRetry }) {
  const { t } = useLanguage();
  const text = code ? t(`errors.${code}`) || t("errors.generic") : message || t("errors.generic");
  return (
    <View style={s.wrap}>
      <Feather name="alert-triangle" size={22} color={colors.red} />
      <Text style={[s.label, s.errorLabel]}>{text}</Text>
      {!!onRetry && (
        <AppButton label={t("common.tryAgain")} onPress={onRetry} style={s.retry} />
      )}
    </View>
  );
}

export function EmptyState({ icon = "inbox", title, subtitle }) {
  return (
    <View style={s.wrap}>
      <Feather name={icon} size={22} color={colors.placeholder} />
      {!!title && <Text style={s.label}>{title}</Text>}
      {!!subtitle && <Text style={s.subtitle}>{subtitle}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: {
    alignItems: "center",
    paddingVertical: space.xxl,
    paddingHorizontal: space.xl,
  },
  label: {
    fontFamily: font.semibold,
    fontSize: 13.5,
    color: colors.text,
    marginTop: space.sm,
    textAlign: "center",
  },
  errorLabel: {
    color: colors.red,
  },
  subtitle: {
    fontFamily: font.regular,
    fontSize: 12.5,
    color: colors.muted,
    marginTop: 4,
    textAlign: "center",
  },
  retry: {
    marginTop: space.md,
    paddingHorizontal: space.xl,
  },
});
