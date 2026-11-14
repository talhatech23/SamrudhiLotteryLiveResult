import React from "react";
import { Text, StyleSheet } from "react-native";
import {
  ScreenLayout,
  Card,
  AppButton,
  TicketRow,
  LoadingState,
  ErrorState,
  EmptyState,
} from "../components";
import { colors, font, space } from "../utils/theme";
import useTicketStatuses from "../hooks/useTicketStatuses";
import { useLanguage } from "../context/LanguageContext";

export default function TicketsScreen({ navigation }) {
  const { t } = useLanguage();
  const { tickets, loading, error, refresh, deleteTicket } = useTicketStatuses();
  const won = tickets.filter((ticket) => ticket.won);
  const checked = tickets.filter((ticket) => !ticket.won);

  return (
    <ScreenLayout title={t("tickets.title")} subtitle={t("tickets.subtitle")}>
      <Card>
        <Text style={s.title}>{t("tickets.infoTitle")}</Text>
        <Text style={s.body}>{t("tickets.infoBody")}</Text>
        <AppButton
          label={t("tickets.addTicket")}
          icon="plus"
          style={s.button}
          onPress={() => navigation.navigate("Check")}
        />
      </Card>

      {loading && <LoadingState label={t("tickets.checking")} />}

      {!loading && !!error && <ErrorState code={error} onRetry={refresh} />}

      {!loading && !error && tickets.length === 0 && (
        <EmptyState
          icon="tag"
          title={t("tickets.noTicketsTitle")}
          subtitle={t("tickets.noTicketsSubtitle")}
        />
      )}

      {!loading && !error && won.length > 0 && (
        <Card rows title={t("tickets.won")} note={String(won.length)}>
          {won.map((ticket, i) => (
            <TicketRow
              key={ticket.id}
              ticket={ticket}
              isLast={i === won.length - 1}
              onRemove={() => deleteTicket(ticket.id)}
            />
          ))}
        </Card>
      )}

      {!loading && !error && checked.length > 0 && (
        <Card rows title={t("tickets.noPrizeYet")} note={String(checked.length)}>
          {checked.map((ticket, i) => (
            <TicketRow
              key={ticket.id}
              ticket={ticket}
              isLast={i === checked.length - 1}
              onRemove={() => deleteTicket(ticket.id)}
            />
          ))}
        </Card>
      )}
    </ScreenLayout>
  );
}

const s = StyleSheet.create({
  title: {
    fontFamily: font.bold,
    fontSize: 15,
    color: colors.text,
  },
  body: {
    fontFamily: font.regular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
    marginTop: 5,
  },
  button: {
    marginTop: space.lg,
  },
});
