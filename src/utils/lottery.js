import { getDateNames } from "../i18n/dateNames";
import { getDict } from "../i18n/translations";

// API dates look like "2026-08-10 09:34:14" and are in UTC (draws happen at
// 3:00 PM IST = 09:30 UTC, and timestamps cluster around 09:00–10:45). Parse
// the components as UTC so the phone shows the correct local time.
export function parseApiDate(raw) {
  if (!raw) return null;
  const match = String(raw).match(
    /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/,
  );
  if (!match) {
    const fallback = new Date(raw);
    return Number.isNaN(fallback.getTime()) ? null : fallback;
  }
  const [, y, m, d, hh, mm, ss] = match;
  return new Date(
    Date.UTC(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm), Number(ss)),
  );
}

export function formatWeekday(date, lang = "en") {
  return date ? getDateNames(lang).weekdays[date.getDay()] : "";
}

export function formatLongDate(date, lang = "en") {
  if (!date) return "";
  const names = getDateNames(lang);
  return `${date.getDate()} ${names.months[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatShortDate(date, lang = "en") {
  if (!date) return "";
  const names = getDateNames(lang);
  return `${names.weekdaysShort[date.getDay()]} ${date.getDate()} ${names.monthsShort[date.getMonth()]}`;
}

export function formatTime(date) {
  if (!date) return "";
  let h = date.getHours();
  const m = date.getMinutes();
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, "0")} ${ampm}`;
}

export function toDateParam(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Indian digit grouping, e.g. "10000000" -> "₹1,00,00,000".
// The API returns amounts inconsistently (sometimes already comma-formatted,
// sometimes plain digits), so we always strip and re-format for consistency.
export function formatAmount(raw) {
  if (!raw) return "";
  const digits = String(raw).replace(/[^\d]/g, "");
  if (!digits) return String(raw);
  const num = digits.replace(/^0+(?=\d)/, "");
  if (num.length <= 3) return `₹${num}`;
  const last3 = num.slice(-3);
  const rest = num.slice(0, -3);
  const grouped = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `₹${grouped},${last3}`;
}

function amountToNumber(raw) {
  return Number(String(raw || "").replace(/[^\d]/g, "")) || 0;
}

// A prize's "result_number" string mixes single winning numbers (with a
// district in parentheses), space-separated series letters + a shared
// number (consolation prize), and space-separated last-N-digit numbers.
export function parsePrizeNumbers(raw) {
  if (!raw) return { numbers: [], district: null };
  const districtMatch = raw.match(/\(([^)]+)\)/);
  const district = districtMatch ? districtMatch[1].trim() : null;
  const cleaned = raw.replace(/\([^)]*\)/g, " ");
  const tokens = cleaned.split(/\s+/).filter(Boolean);

  const numbers = [];
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const next = tokens[i + 1];
    if (/^[A-Za-z]{1,3}$/.test(token) && next && /^\d+$/.test(next)) {
      numbers.push(`${token.toUpperCase()} ${next}`);
      i++;
    } else {
      numbers.push(token.toUpperCase());
    }
  }
  return { numbers, district };
}

export function cleanNumber(value) {
  return String(value || "")
    .replace(/[^A-Za-z0-9]/g, "")
    .toUpperCase();
}

// Used by the "find your number" search inside a single result: a loose
// suffix match against whatever digits/letters the user has typed so far.
export function numberMatchesQuery(entryRaw, query) {
  const q = cleanNumber(query);
  if (!q) return false;
  return cleanNumber(entryRaw).endsWith(q);
}

// Real prize-matching rule: tiers listing full series numbers (letters +
// digits) require an exact match; tiers that only list trailing digits match
// any ticket whose own trailing digits are equal.
function entryMatchesTicket(entryRaw, ticketClean) {
  const entryClean = cleanNumber(entryRaw);
  if (!entryClean) return false;
  if (/[A-Z]/.test(entryClean)) {
    return entryClean === ticketClean;
  }
  const n = entryClean.length;
  return ticketClean.length >= n && ticketClean.slice(-n) === entryClean;
}

export function findTicketMatches(ticketNumber, results) {
  const ticketClean = cleanNumber(ticketNumber);
  if (!ticketClean) return [];
  const matches = [];
  for (const result of results) {
    for (const prize of result.prizes || []) {
      const { numbers, district } = parsePrizeNumbers(prize.result_number);
      if (numbers.some((n) => entryMatchesTicket(n, ticketClean))) {
        matches.push({ result, prize, district });
      }
    }
  }
  return matches;
}

export function bestMatch(matches) {
  if (!matches || !matches.length) return null;
  return matches.reduce((best, current) =>
    amountToNumber(current.prize.prize_amount) > amountToNumber(best.prize.prize_amount)
      ? current
      : best,
  );
}

// Flattens every individual winning number across a set of results, for
// features like number-suggestion-while-typing — always sourced from real
// API data, never invented.
export function listAllNumbers(results) {
  const out = [];
  for (const result of results || []) {
    for (const prize of result.prizes || []) {
      const { numbers } = parsePrizeNumbers(prize.result_number);
      for (const number of numbers) {
        out.push({
          number,
          prizeName: prize.prize_name,
          drawName: result.name,
          drawDate: result.created_at,
          resultId: result.id,
        });
      }
    }
  }
  return out;
}

export function getFirstPrize(result) {
  return result?.prizes?.find((p) => /1st/i.test(p.prize_name)) || null;
}

// Up to three tiers other than 1st (typically Cons, 2nd, 3rd) for a compact
// summary card — whatever the API actually lists next, in its own order.
export function getHighlightPrizes(result) {
  if (!result?.prizes) return [];
  return result.prizes.filter((p) => !/1st/i.test(p.prize_name)).slice(0, 3);
}

export function formatSavedAgo(isoString, lang = "en", now = new Date()) {
  const saved = new Date(isoString);
  if (Number.isNaN(saved.getTime())) return "";
  const savedDay = new Date(saved.getFullYear(), saved.getMonth(), saved.getDate());
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((today - savedDay) / 86400000);
  const dict = getDict(lang);
  if (days <= 0) return dict.time.today;
  if (days === 1) return dict.time.yesterday;
  if (days < 7) return dict.time.daysAgo.replace("{n}", days);
  return formatShortDate(saved, lang);
}

// "Samrudhi Lottery Result Today" -> "Samrudhi",
// "STHREE-SAKTHI Lottery Result Today" -> "Sthree-Sakthi". Draw codes such
// as KN-590 / BR-111 are kept as-is.
const NAME_NOISE = /\s+(lottery|kerala|results?|today|live)\s*$/i;

export function shortDrawName(name) {
  // The API occasionally misspells this draw as "Samrudi".
  let out = String(name || "").trim().replace(/samrudi/i, "Samrudhi");
  while (NAME_NOISE.test(out)) out = out.replace(NAME_NOISE, "");
  out = out
    .split(/\s+/)
    .map((word) =>
      /\d/.test(word) || word.length <= 2
        ? word.toUpperCase()
        : word.toLowerCase().replace(/(^|-)([a-z])/g, (m, sep, c) => sep + c.toUpperCase()),
    )
    .join(" ");
  return out || String(name || "");
}

// Compact Indian amount for big headline figures: ₹1 Crore, ₹30 Lakh, ₹5,000.
export function formatAmountShort(raw) {
  const value = amountToNumber(raw);
  if (!value) return formatAmount(raw);
  const trim = (n) => String(Number(n.toFixed(2)));
  if (value >= 10000000) return `₹${trim(value / 10000000)} Crore`;
  if (value >= 100000) return `₹${trim(value / 100000)} Lakh`;
  return formatAmount(raw);
}

export function isSameDay(a, b) {
  return (
    !!a &&
    !!b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

// A result counts as "new" (crown + blinking badge) while it's live or on
// the day it was declared.
export function isFreshResult(result, now = new Date()) {
  if (!result) return false;
  return !!result.is_live || isSameDay(parseApiDate(result.created_at), now);
}

// Prize tiers still being filled in by the API during a live draw.
export function isPrizePending(prize) {
  return !!prize?.typing || !String(prize?.result_number || "").trim();
}

// Plain-text summary of a result for the system share sheet.
export function buildResultShareText(result, t, lang = "en") {
  const first = getFirstPrize(result);
  const { numbers, district } = first
    ? parsePrizeNumbers(first.result_number)
    : { numbers: [], district: null };
  const date = parseApiDate(result?.created_at);
  return t("dl.shareResult", {
    date: `${formatWeekday(date, lang)}, ${formatLongDate(date, lang)}`,
    amount: first ? formatAmountShort(first.prize_amount) : "",
    number: numbers[0] || "—",
    district: district ? ` (${district})` : "",
  });
}
