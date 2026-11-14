import React from "react";
import { Text, StyleSheet } from "react-native";
import { ScreenLayout, Card } from "../components";
import { colors, font } from "../utils/theme";
import { useLanguage } from "../context/LanguageContext";

export default function PrivacyScreen({ navigation }) {
  const { t } = useLanguage();

  return (
    <ScreenLayout
      title={t("menu.privacy")}
      subtitle={t("privacy.subtitle")}
      onBack={() => navigation.goBack()}
    >
      <Card>
        <Text style={s.intro}>{t("privacy.intro")}</Text>
      </Card>

      <Card title={t("privacy.storedTitle")}>
        <Text style={s.body}>{t("privacy.storedBody")}</Text>
      </Card>

      <Card title={t("privacy.notCollectedTitle")}>
        <Text style={s.body}>{t("privacy.notCollectedBody")}</Text>
      </Card>

      <Card title={t("privacy.thirdPartyTitle")}>
        <Text style={s.body}>{t("privacy.thirdPartyBody")}</Text>
      </Card>

      <Card title={t("privacy.changesTitle")}>
        <Text style={s.body}>{t("privacy.changesBody")}</Text>
      </Card>
    </ScreenLayout>
  );
}

const s = StyleSheet.create({
  intro: {
    fontFamily: font.medium,
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
  body: {
    fontFamily: font.regular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
  },
});
