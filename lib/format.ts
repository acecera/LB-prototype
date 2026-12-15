type Price = number | string;

const num = (value: Price): number => (typeof value === "string" ? parseFloat(value) : value);
const trim = (value: number, digits: number): string => value.toFixed(digits).replace(/\.0+$/, "");

/** A YES price (0–1) as a chance: whole percents, one decimal near 0% and 100%. */
export function chance(price: Price): string {
  const pct = num(price) * 100;
  return pct < 1 || pct > 99 ? `${trim(pct, 1)}%` : `${Math.round(pct)}%`;
}

/** A price (0–1 dollars) in cents. */
export function cents(price: Price): string {
  return `${trim(num(price) * 100, 1)}¢`;
}

/** A contract count shortened for small spaces: 183, 2.5K, 484K, 1.82M. */
export function compact(count: Price): string {
  const n = num(count);
  if (n < 1_000) return `${Math.round(n)}`;
  if (n < 1_000_000) {
    const k = n / 1_000;
    return `${k < 100 ? trim(k, 1) : Math.round(k)}K`;
  }
  const m = n / 1_000_000;
  return `${m < 10 ? trim(m, 2) : trim(m, 1)}M`;
}

/** The move in cents from the previous price to the last one; empty when there is no previous price. */
export function priceChange(last: Price, previous: Price): string {
  if (num(previous) <= 0) return "";
  const moved = Math.round((num(last) - num(previous)) * 1000) / 10;
  if (moved === 0) return "no change";
  return `${moved > 0 ? "+" : "−"}${trim(Math.abs(moved), 1)}`;
}

const DATE = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** A close time (ISO) as a short date: Jan 1, 2031. */
export function closesOn(iso: string): string {
  return DATE.format(new Date(iso));
}

const TIP = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/Chicago",
});

/** A game's start time in Central time: Dec 15 · 7:00 PM CT. */
export function tipOff(iso: string): string {
  const parts = Object.fromEntries(TIP.formatToParts(new Date(iso)).map((p) => [p.type, p.value]));
  return `${parts.month} ${parts.day} · ${parts.hour}:${parts.minute} ${parts.dayPeriod} CT`;
}

/** First letters of the first and last name: Victor Wembanyama → VW. */
export function initials(name: string): string {
  const words = name.split(" ").filter(Boolean);
  return `${words[0]?.[0] ?? ""}${words.length > 1 ? words[words.length - 1][0] : ""}`.toUpperCase();
}
