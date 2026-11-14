import AsyncStorage from "@react-native-async-storage/async-storage";
import { cleanNumber } from "../utils/lottery";

const STORAGE_KEY = "@kerala_lottery/saved_tickets";

async function readAll() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeAll(tickets) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
}

// Only the ticket number and when it was saved live on-device — win/loss
// status is always computed fresh against the live API, never stored.
export async function getSavedTickets() {
  const tickets = await readAll();
  return tickets.sort((a, b) => (a.savedAt < b.savedAt ? 1 : -1));
}

export async function saveTicket(number) {
  const clean = cleanNumber(number);
  if (!clean) throw new Error("Enter a ticket number before saving.");

  const tickets = await readAll();
  const existing = tickets.find((t) => cleanNumber(t.number) === clean);
  if (existing) return existing;

  const ticket = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    number: number.trim().toUpperCase(),
    savedAt: new Date().toISOString(),
  };
  await writeAll([...tickets, ticket]);
  return ticket;
}

export async function removeTicket(id) {
  const tickets = await readAll();
  await writeAll(tickets.filter((t) => t.id !== id));
}
