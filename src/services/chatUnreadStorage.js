import AsyncStorage from "@react-native-async-storage/async-storage";

const PREFIX = "@kerala_lottery/chat_seen/";
const listeners = new Set();

function keyFor(collectionName) {
  return `${PREFIX}${collectionName}`;
}

function emit() {
  listeners.forEach((listener) => listener());
}

export function subscribeChatUnreadChanges(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function getSeenChatMessageId(collectionName) {
  if (!collectionName) return null;
  try {
    return await AsyncStorage.getItem(keyFor(collectionName));
  } catch {
    return null;
  }
}

export async function markChatRead(collectionName, messageId) {
  if (!collectionName || !messageId) return;
  await AsyncStorage.setItem(keyFor(collectionName), messageId);
  emit();
}
