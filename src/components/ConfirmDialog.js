import React from "react";
import { View, Text, Modal, Pressable, StyleSheet } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { colors, font, space, radius } from "../utils/theme";
import AppButton from "./AppButton";

export default function ConfirmDialog({
  visible,
  icon = "alert-triangle",
  title,
  message,
  cancelLabel,
  confirmLabel,
  destructive = false,
  onCancel,
  onConfirm,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <View style={s.fill}>
        <Pressable
          style={s.scrim}
          onPress={onCancel}
          accessibilityLabel={cancelLabel}
        />
        <View style={s.card}>
          <View style={[s.iconWrap, destructive && s.iconWrapDanger]}>
            <Feather
              name={icon}
              size={22}
              color={destructive ? colors.red : colors.primary}
            />
          </View>

          <Text style={s.title}>{title}</Text>
          {!!message && <Text style={s.message}>{message}</Text>}

          <View style={s.actions}>
            <AppButton
              label={cancelLabel}
              variant="outline"
              onPress={onCancel}
              style={s.action}
            />
            <AppButton
              label={confirmLabel}
              variant={destructive ? "danger" : "primary"}
              onPress={onConfirm}
              style={s.action}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  fill: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: space.xxl,
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
  },
  card: {
    width: "100%",
    maxWidth: 320,
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: space.xl,
    alignItems: "center",
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: radius.lg,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: space.md,
  },
  iconWrapDanger: {
    backgroundColor: colors.redSoft,
  },
  title: {
    fontFamily: font.bold,
    fontSize: 16,
    color: colors.text,
    textAlign: "center",
  },
  message: {
    fontFamily: font.regular,
    fontSize: 13,
    color: colors.muted,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 18,
  },
  actions: {
    flexDirection: "row",
    marginTop: space.xl,
    width: "100%",
  },
  action: {
    flex: 1,
    marginHorizontal: 5,
  },
});
