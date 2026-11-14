const BASE_URL = "https://keralalottery.com.co/apis/chats.php";

export class ChatApiError extends Error {
  constructor(code, message) {
    super(message || code);
    this.name = "ChatApiError";
    this.code = code;
  }
}

async function request(params = {}) {
  const query = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join("&");
  const url = query ? `${BASE_URL}?${query}` : BASE_URL;

  let response;
  try {
    response = await fetch(url);
  } catch {
    throw new ChatApiError("network", "Unable to reach the chat server.");
  }

  if (!response.ok) {
    throw new ChatApiError("server", `Chat server returned an error (${response.status}).`);
  }

  let json;
  try {
    json = await response.json();
  } catch {
    throw new ChatApiError("unreadable", "The chat server sent an unreadable response.");
  }

  if (!json || json.success !== true) {
    throw new ChatApiError("failed", "The chat server reported a failure.");
  }

  return json;
}

export async function fetchChats(params = {}) {
  const json = await request(params);
  return { chats: json.data || [], meta: json.meta || null };
}

export async function fetchActiveChat() {
  const { chats } = await fetchChats({ limit: 1 });
  return chats[0] || null;
}
