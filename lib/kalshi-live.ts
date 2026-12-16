import { SOURCES } from "./categories";
import { fromKalshiEvent, type KalshiEvent, type MarketEvent } from "./markets";

const BASE = "https://api.elections.kalshi.com/trade-api/v2";
const SERIES_PER_TAB = 8;
const EVENTS_PER_SERIES = 2;
const OUTCOMES_KEPT = 6;

type GetJson = (url: string) => Promise<any>;

// Some series lists are several MB, too big for Next's data cache; the Explore page itself is cached instead.
const getJson: GetJson = async (url) => {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`Kalshi ${res.status}`);
  return res.json();
};

const orNothing = async <T>(work: Promise<T[]>): Promise<T[]> => work.catch(() => []);

const withMarkets = (events: KalshiEvent[]) => events.filter((e) => e.markets?.length).map(fromKalshiEvent);

interface Series {
  ticker: string;
  volume: number;
}

async function seriesIn(category: string, get: GetJson): Promise<Series[]> {
  const params = new URLSearchParams({ category, include_volume: "true" });
  const { series } = await get(`${BASE}/series?${params}`);
  return series.map((s: { ticker: string; volume_fp: string }) => ({ ticker: s.ticker, volume: Number(s.volume_fp ?? 0) }));
}

async function openEvents(seriesTicker: string, get: GetJson): Promise<KalshiEvent[]> {
  const params = new URLSearchParams({
    series_ticker: seriesTicker,
    status: "open",
    with_nested_markets: "true",
    limit: String(EVENTS_PER_SERIES),
  });
  return (await get(`${BASE}/events?${params}`)).events;
}

/** Keeps the likeliest outcomes, so pages stay small, and the event's full 24h volume for ranking. */
function trimmed(event: MarketEvent): MarketEvent {
  const volume24h = event.outcomes.reduce((sum, o) => sum + (o.volume24h ?? 0), 0);
  const outcomes = [...event.outcomes].sort((a, b) => b.chance - a.chance).slice(0, OUTCOMES_KEPT);
  return { ...event, outcomes, volume24h };
}

/** Explore's events: each tab's most traded series, and their next open events. Empty when Kalshi can't be reached. */
export async function kalshiExplore(get: GetJson = getJson): Promise<MarketEvent[]> {
  const perTab = await Promise.all(
    Object.values(SOURCES).map(async (categories) => {
      const series = (await Promise.all(categories.map((c) => orNothing(seriesIn(c, get)))))
        .flat()
        .sort((a, b) => b.volume - a.volume)
        .slice(0, SERIES_PER_TAB);
      return (await Promise.all(series.map((s) => orNothing(openEvents(s.ticker, get))))).flat();
    }),
  );
  const unique = new Map(perTab.flat().map((e) => [e.event_ticker, e]));
  return withMarkets([...unique.values()]).map(trimmed);
}

/** One event by ticker, or null when Kalshi can't be reached. */
export async function kalshiEvent(ticker: string, get: GetJson = getJson): Promise<MarketEvent | null> {
  try {
    const data = await get(`${BASE}/events/${encodeURIComponent(ticker)}?with_nested_markets=true`);
    return withMarkets([{ ...data.event, markets: data.event.markets ?? data.markets }])[0] ?? null;
  } catch {
    return null;
  }
}
