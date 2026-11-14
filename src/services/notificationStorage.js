import AsyncStorage from "@react-native-async-storage/async-storage";

const NOTIFICATIONS_KEY = "@kerala_lottery/notifications";
const SEEN_RESULT_IDS_KEY = "@kerala_lottery/seen_result_ids";

async function readNotifications() {
  try {
    const raw = await AsyncStorage.getItem(NOTIFICATIONS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

async function writeNotifications(list) {
  await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(list));
}

async function readSeenIds() {
  try {
    const raw = await AsyncStorage.getItem(SEEN_RESULT_IDS_KEY);
    return raw ? JSON.parse(raw) : null; // null = never initialized
  } catch {
    return null;
  }
}

async function writeSeenIds(ids) {
  await AsyncStorage.setItem(SEEN_RESULT_IDS_KEY, JSON.stringify(ids));
}

export async function getNotifications() {
  const list = await readNotifications();
  return list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function getUnreadCount() {
  const list = await readNotifications();
  return list.filter((n) => !n.read).length;
}

// Compares a freshly-fetched batch of results against the declared results
// we've already notified about. A result keeps the same id while it's live
// and after it's declared, so "seen" is tracked only for declared results —
// otherwise a result that was already on screen as live (is_live: true)
// would have its id recorded early, and the live -> declared transition
// (the moment there's actually something to notify about) would never fire.
// The first time this ever runs, it just records a baseline (no
// notifications) so opening the app doesn't flood the list with "new"
// entries for results that were already declared.
export async function recordNewResults(results) {
  if (!results || !results.length) return [];
  const declared = results.filter((r) => !r.is_live);
  const seen = await readSeenIds();

  if (seen === null) {
    await writeSeenIds(declared.map((r) => r.id));
    return [];
  }

  const seenSet = new Set(seen);
  const newOnes = declared.filter((r) => !seenSet.has(r.id));
  if (!newOnes.length) return [];

  const additions = newOnes.map((r) => ({
    id: `${r.id}-${Date.now()}`,
    resultId: r.id,
    drawName: r.name,
    declaredAt: r.updated_at || r.created_at,
    createdAt: new Date().toISOString(),
    read: false,
  }));

  const existing = await readNotifications();
  await writeNotifications([...additions, ...existing]);
  await writeSeenIds([...seenSet, ...newOnes.map((r) => r.id)]);
  return additions;
}

export async function markAllRead() {
  const list = await readNotifications();
  await writeNotifications(list.map((n) => ({ ...n, read: true })));
}

export async function removeNotification(id) {
  const list = await readNotifications();
  await writeNotifications(list.filter((n) => n.id !== id));
}

// Clears the visible log only — the seen-result-ids baseline is kept, so
// results already notified about don't come back as "new" again.
export async function clearAllNotifications() {
  await writeNotifications([]);
}
