import { LOTTERY, isOurLottery } from "../constants/lottery";

const BASE_URL = "https://keralalottery.com.co/apis/results.php";

// Identical requests within this window share one network call (Home, the
// ticket checker and saved-ticket status all ask for overlapping data).
const CACHE_MS = 10000;
const cache = new Map(); // url -> { at, promise }

// `code` is a machine-readable key (matches translations.errors.*) so the UI
// can show a localized message instead of this hardcoded English fallback.
export class LotteryApiError extends Error {
  constructor(code, message) {
    super(message || code);
    this.name = "LotteryApiError";
    this.code = code;
  }
}

function buildUrl(params) {
  const query = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join("&");
  return query ? `${BASE_URL}?${query}` : BASE_URL;
}

async function fetchJson(url) {
  let response;
  try {
    response = await fetch(url);
  } catch {
    throw new LotteryApiError(
      "network",
      "Unable to reach the results server. Check your internet connection.",
    );
  }

  if (!response.ok) {
    throw new LotteryApiError("server", `Results server returned an error (${response.status}).`);
  }

  let json;
  try {
    json = await response.json();
  } catch {
    throw new LotteryApiError("unreadable", "The results server sent an unreadable response.");
  }

  if (!json || json.success !== true) {
    throw new LotteryApiError("failed", "The results server reported a failure.");
  }

  return json;
}

function request(params = {}, { fresh = false } = {}) {
  const url = buildUrl(params);
  const hit = cache.get(url);
  if (!fresh && hit && Date.now() - hit.at < CACHE_MS) return hit.promise;

  const promise = fetchJson(url);
  cache.set(url, { at: Date.now(), promise });
  promise.catch(() => cache.delete(url)); // never cache failures
  return promise;
}

// params: { page, limit, from, to } — always scoped to this app's lottery.
// options: { fresh } skips the short-lived cache (polling, pull-to-refresh).
export async function fetchResults(params = {}, options) {
  const json = await request({ ...params, type: LOTTERY.type }, options);
  const results = (json.data || []).filter(isOurLottery);
  return { results, meta: json.meta || null };
}

// Returns null for results that belong to any other lottery (e.g. an old
// notification or a broadcast push for a different draw).
export async function fetchResultById(id, options) {
  const json = await request({ id }, options);
  const result = json.data || null;
  return isOurLottery(result) ? result : null;
}
