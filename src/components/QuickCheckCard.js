import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { colors, font, nums, radius, shadow, space } from "../utils/theme";
import { cleanNumber } from "../utils/lottery";
import { useLanguage } from "../context/LanguageContext";

// One-step ticket check right on Home: type the number, tap Check, and the
// Check screen opens with the result already running.
export default function QuickCheckCard({ onCheck, style }) {
  const { t } = useLanguage();
  const [number, setNumber] = useState("");
  const ready = cleanNumber(number).length >= 3;

  const submit = () => {
    if (!ready) return;
    onCheck(number.trim().toUpperCase());
    setNumber("");
  };

  return (
    <View style={[s.card, style]}>
      <Text style={s.title}>{t("dl.quickCheckTitle")}</Text>
      <Text style={s.hint}>{t("dl.quickCheckHint")}</Text>
      <View style={s.row}>
        <View style={s.inputWrap}>
          <Feather name="hash" size={16} color={colors.muted} />
          <TextInput
            value={number}
            onChangeText={setNumber}
            onSubmitEditing={submit}
            placeholder={t("check.placeholder")}
            placeholderTextColor={colors.placeholder}
            autoCapitalize="characters"
            autoCorrect={false}
            returnKeyType="search"
            style={s.input}
            accessibilityLabel={t("check.label")}
          />
        </View>
        <Pressable
          onPress={submit}
          disabled={!ready}
          accessibilityRole="button"
          accessibilityLabel={t("dl.check")}
          style={({ pressed }) => [s.button, !ready && s.buttonOff, pressed && s.pressed]}
        >
          <Text style={s.buttonText}>{t("dl.check")}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg + 4,
    borderWidth: 1,
    borderColor: colors.line,
    padding: space.lg,
    marginBottom: space.xl,
    boxShadow: shadow.card,
  },
  title: { fontFamily: font.bold, fontSize: 15, color: colors.text },
  hint: { fontFamily: font.regular, fontSize: 12.5, color: colors.muted, marginTop: 2 },
  row: { flexDirection: "row", alignItems: "center", marginTop: space.md },
  inputWrap: {
    flex: 1,
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    backgroundColor: colors.cardAlt,
  },
  input: {
    flex: 1,
    fontFamily: font.bold,
    fontSize: 17,
    letterSpacing: 1.5,
    color: colors.text,
    marginHorizontal: space.sm,
    padding: 0,
    ...nums,
  },
  button: {
    height: 50,
    paddingHorizontal: 18,
    marginLeft: space.sm,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
  },
  buttonOff: { opacity: 0.45 },
  pressed: { backgroundColor: colors.primaryDark },
  buttonText: { fontFamily: font.bold, fontSize: 14.5, color: colors.white },
});
