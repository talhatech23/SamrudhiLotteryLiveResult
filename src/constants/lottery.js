// Single source of truth for which lottery this app is built for. Every API
// call is scoped to `type`, and anything the API returns is double-checked
// against `slug`, so no other draw can leak into the UI. To re-brand the app
// for another Kerala lottery, change this file + src/i18n/samrudhi.js.
export const LOTTERY = {
  type: "Samrudhi", // API `type` filter
  slug: "samrudhi", // API `slug` of each result
  name: "Samrudhi",
  // The API sometimes misspells the draw name ("Samrudi Lottery Result").
  namePattern: /samrudh?i/i,
  drawWeekday: 0, // 0 = Sunday
  drawHourIST: 15, // 3:00 PM India Standard Time
  drawMinuteIST: 0,
  // Results are usually fully announced within ~90 minutes of the draw.
  resultWindowMinutes: 90,
};

const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export function isOurLottery(result) {
  if (!result) return false;
  const slug = String(result.slug || "").toLowerCase();
  if (slug) return slug === LOTTERY.slug;
  return LOTTERY.namePattern.test(String(result.name || ""));
}

// Start of the draw (an absolute instant) for the IST calendar day that
// contains `istWall` (a Date whose UTC fields hold IST wall-clock time).
function drawInstantForIstDay(istWall) {
  const utcMidnight = Date.UTC(
    istWall.getUTCFullYear(),
    istWall.getUTCMonth(),
    istWall.getUTCDate(),
  );
  const wallMs = utcMidnight + (LOTTERY.drawHourIST * 60 + LOTTERY.drawMinuteIST) * 60000;
  return new Date(wallMs - IST_OFFSET_MS);
}

// The current or upcoming draw, independent of the phone's own timezone.
// While the result window of today's draw is still open, that draw is
// returned (so the UI can say "results being announced").
export function getDrawSchedule(now = new Date()) {
  const istWall = new Date(now.getTime() + IST_OFFSET_MS);
  const daysAhead = (LOTTERY.drawWeekday - istWall.getUTCDay() + 7) % 7;
  let draw = drawInstantForIstDay(new Date(istWall.getTime() + daysAhead * DAY_MS));
  const windowEnd = (d) => d.getTime() + LOTTERY.resultWindowMinutes * 60000;
  if (now.getTime() > windowEnd(draw)) {
    draw = new Date(draw.getTime() + 7 * DAY_MS);
  }
  const msUntil = draw.getTime() - now.getTime();
  return {
    draw,
    msUntil,
    isToday: msUntil < DAY_MS && istWall.getUTCDay() === LOTTERY.drawWeekday,
    // from 15 min before the draw until the result window closes
    inDrawWindow: msUntil <= 15 * 60000 && now.getTime() <= windowEnd(draw),
    started: msUntil <= 0,
  };
}

export function isDrawDay(date) {
  return !!date && date.getDay() === LOTTERY.drawWeekday;
}
