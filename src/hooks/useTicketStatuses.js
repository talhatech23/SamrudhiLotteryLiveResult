import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { fetchResults } from "../services/lotteryApi";
import { getSavedTickets, saveTicket, removeTicket } from "../services/ticketStorage";
import { bestMatch, findTicketMatches } from "../utils/lottery";

// The full published history is small (a few hundred records), so a single
// fetch covers it — no need to know which specific draw a saved ticket is for.
const HISTORY_LIMIT = 500;

export default function useTicketStatuses() {
  const [tickets, setTickets] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [savedTickets, resultsResponse] = await Promise.all([
        getSavedTickets(),
        fetchResults({ limit: HISTORY_LIMIT }),
      ]);
      setTickets(savedTickets);
      setResults(resultsResponse.results);
    } catch (err) {
      setError(err.code || "generic");
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const ticketsWithStatus = tickets.map((ticket) => {
    const top = bestMatch(findTicketMatches(ticket.number, results));
    return { ...ticket, won: !!top, match: top };
  });

  const addTicket = useCallback(
    async (number) => {
      await saveTicket(number);
      await load();
    },
    [load],
  );

  const deleteTicket = useCallback(
    async (id) => {
      await removeTicket(id);
      await load();
    },
    [load],
  );

  return {
    tickets: ticketsWithStatus,
    loading,
    error,
    refresh: load,
    addTicket,
    deleteTicket,
  };
}
