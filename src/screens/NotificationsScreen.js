import React, { useState } from "react";
import { View, Text, Pressable, ActivityIndicator, StyleSheet } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { ScreenLayout, Card, LoadingState, EmptyState, ConfirmDialog } from "../components";
import { colors, font, space, radius } from "../utils/theme";
import { useLanguage } from "../context/LanguageContext";
import useNotifications from "../hooks/useNotifications";
import { fetchResultById } from "../services/lotteryApi";
import { formatSavedAgo, parseApiDate } from "../utils/lottery";

export default function NotificationsScreen({ navigation }) {
  const { language, t } = useLanguage();
  const { notifications, loading, remove, clearAll } = useNotifications();
  const [openingId, setOpeningId] = useState(null);
  const [confirmingClear, setConfirmingClear] = useState(false);

  const onOpen = async (item) => {
    if (openingId) return;
    setOpeningId(item.id);
    try {
      const result = await fetchResultById(item.resultId);
      if (result) navigation.navigate("PrizeDetail", { result });
    } catch {
      // if the fetch fails, just stay on this screen
    } finally {
      setOpeningId(null);
    }
  };

  const onClearAll = () => setConfirmingClear(true);

  const onConfirmClear = () => {
    setConfirmingClear(false);
    clearAll();
  };

  return (
    <ScreenLayout
      title={t("menu.notifications")}
      subtitle={t("notifications.subtitle")}
      onBack={() => navigation.goBack()}
    >
      {loading && <LoadingState label={t("common.loading")} />}

      {!loading && notifications.length === 0 && (
        <EmptyState
          icon="bell"
          title={t("notifications.emptyTitle")}
          subtitle={t("notifications.emptySubtitle")}
        />
      )}

      {!loading && notifications.length > 0 && (
        <>
          <View style={s.headerRow}>
            <Pressable onPress={onClearAll} hitSlop={8}>
              <Text style={s.clearAll}>{t("notifications.clearAll")}</Text>
            </Pressable>
          </View>

          <Card rows>
            {notifications.map((item, i) => (
              <Pressable
                key={item.id}
                onPress={() => onOpen(item)}
                style={({ pressed }) => [
                  s.row,
                  i === notifications.length - 1 && s.rowLast,
                  pressed && s.rowPressed,
                ]}
              >
                <View style={s.iconWrap}>
                  <Feather name="bell" size={17} color={colors.primary} />
                  {!item.read && <View style={s.dot} />}
                </View>
                <View style={s.rowText}>
                  <Text style={s.drawName} numberOfLines={1}>
                    {item.drawName}
                  </Text>
                  <Text style={s.message} numberOfLines={1}>
                    {t("notifications.newResult")} · {formatSavedAgo(item.declaredAt, language)}
                  </Text>
                </View>
                {openingId === item.id ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <Feather name="chevron-right" size={18} color={colors.placeholder} />
                )}
                <Pressable onPress={() => remove(item.id)} hitSlop={10} style={s.removeBtn}>
                  <Feather name="x" size={16} color={colors.placeholder} />
                </Pressable>
              </Pressable>
            ))}
          </Card>
        </>
      )}

      <ConfirmDialog
        visible={confirmingClear}
        icon="trash-2"
        destructive
        title={t("notifications.clearConfirmTitle")}
        message={t("notifications.clearConfirmBody")}
        cancelLabel={t("common.cancel")}
        confirmLabel={t("notifications.clearConfirmAction")}
        onCancel={() => setConfirmingClear(false)}
        onConfirm={onConfirmClear}
      />
    </ScreenLayout>
  );
}

const s = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: space.sm,
  },
  clearAll: {
    fontFamily: font.semibold,
    fontSize: 12.5,
    color: colors.red,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: space.xl,
    paddingVertical: space.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rowPressed: {
    backgroundColor: colors.cardAlt,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginRight: space.md,
  },
  dot: {
    position: "absolute",
    top: -2,
    right: -2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.red,
    borderWidth: 1.5,
    borderColor: colors.card,
  },
  rowText: {
    flex: 1,
    minWidth: 0,
    marginRight: space.sm,
  },
  drawName: {
    fontFamily: font.bold,
    fontSize: 14.5,
    color: colors.text,
  },
  message: {
    fontFamily: font.regular,
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  removeBtn: {
    marginLeft: space.sm,
    padding: 4,
  },
});
