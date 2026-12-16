import { categoryOf, SOURCES } from "./categories";
import { outcomeImages } from "./images";
import { GAME_SERIES, kalshiStart, type League, type LiveGame } from "./live";
import { fromKalshiEvent, type KalshiEvent, type MarketEvent, type Outcome } from "./markets";

const BASE = "https://api.elections.kalshi.com/trade-api/v2";
const EVENTS_PER_TAB = 12;
const SERIES_TRIED_PER_TAB = 40;
const EVENTS_PER_SERIES = 2;
const OUTCOMES_KEPT = 6;
const CALLS_AT_ONCE = 2;
const RETRIES = 3;

type GetJson = (url: string) => Promise<any>;

// Cached for five minutes. Don't use cache: "no-store" here: it makes every page that calls Kalshi dynamic,
// so each visit would redo the whole crawl. Series lists over 2 MB just aren't kept by Next's data cache.
const getJson: GetJson = async (url) => {
  const res = await fetch(url, { next: { revalidate: 300 } });
  if (!res.ok) throw new Error(`Kalshi ${res.status}`);
  return res.json();
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Kalshi refuses bursts: two calls at once, and up to three retries, each waiting twice as long. */
function limited(get: GetJson, retryMs: number): GetJson {
  let active = 0;
  const waiting: (() => void)[] = [];
  const once: GetJson = async (url) => {
    while (active >= CALLS_AT_ONCE) await new Promise<void>((resolve) => waiting.push(resolve));
    active++;
    try {
      return await get(url);
    } finally {
      active--;
      waiting.shift()?.();
    }
  };
  return async (url) => {
    for (let attempt = 0; ; attempt++) {
      try {
        return await once(url);
      } catch (error) {
        if (attempt === RETRIES) throw error;
        await wait(retryMs * 2 ** attempt);
      }
    }
  };
}

/** For Live: odds every 30 seconds, team logos once a day. */
const liveGet: GetJson = async (url) => {
  const res = await fetch(url, { next: { revalidate: url.includes("/metadata") ? 86400 : 30 } });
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

/** Sports events get each team's (or player's) image from the event's metadata. */
async function withTeamImages(event: MarketEvent, get: GetJson): Promise<MarketEvent> {
  if (categoryOf(event.category) !== "Sports") return event;
  try {
    const ticker = event.id.slice("KALSHI:".length);
    const images = outcomeImages(await get(`${BASE}/events/${encodeURIComponent(ticker)}/metadata`));
    return { ...event, outcomes: event.outcomes.map((o) => (images.has(o.id) ? { ...o, image: images.get(o.id) } : o)) };
  } catch {
    return event;
  }
}

/** Keeps the likeliest outcomes, so pages stay small, and the event's full 24h volume for ranking. */
function trimmed(event: MarketEvent): MarketEvent {
  const volume24h = event.outcomes.reduce((sum, o) => sum + (o.volume24h ?? 0), 0);
  const outcomes = [...event.outcomes].sort((a, b) => b.chance - a.chance).slice(0, OUTCOMES_KEPT);
  return { ...event, outcomes, volume24h };
}

/** A tab's events: down its series by volume, skipping any with nothing open, until it has enough. */
async function tabEvents(categories: string[], get: GetJson): Promise<KalshiEvent[]> {
  const series = (await Promise.all(categories.map((c) => orNothing(seriesIn(c, get)))))
    .flat()
    .sort((a, b) => b.volume - a.volume)
    .slice(0, SERIES_TRIED_PER_TAB);
  const events: KalshiEvent[] = [];
  for (const s of series) {
    if (events.length >= EVENTS_PER_TAB) break;
    events.push(...(await orNothing(openEvents(s.ticker, get))));
  }
  return events;
}

/** Explore's events: each tab's most traded series with something open. Empty when Kalshi can't be reached. */
export async function kalshiExplore(get: GetJson = getJson, retryMs = 500): Promise<MarketEvent[]> {
  const calls = limited(get, retryMs);
  const perTab = await Promise.all(Object.values(SOURCES).map((categories) => tabEvents(categories, calls)));
  const unique = new Map(perTab.flat().map((e) => [e.event_ticker, e]));
  const events = await Promise.all(withMarkets([...unique.values()]).map((e) => withTeamImages(e, calls)));
  return events.map(trimmed);
}

const GAMES_PER_LEAGUE = 16;

/** The next open games in the NFL, NBA and NHL, with team logos. Empty for a league Kalshi fails on. */
export async function kalshiGames(get: GetJson = liveGet, retryMs = 500): Promise<LiveGame[]> {
  const calls = limited(get, retryMs);
  const perLeague = await Promise.all(
    (Object.entries(GAME_SERIES) as [League, string][]).map(async ([league, series]) => {
      const params = new URLSearchParams({
        series_ticker: series,
        status: "open",
        with_nested_markets: "true",
        limit: String(GAMES_PER_LEAGUE),
      });
      const events = await orNothing(calls(`${BASE}/events?${params}`).then((page) => page.events as KalshiEvent[]));
      return Promise.all(
        events
          .filter((e) => e.markets?.length)
          .map(async (raw) => {
            const event = await withTeamImages(fromKalshiEvent(raw), calls);
            return { league, key: raw.event_ticker.split("-")[1], start: kalshiStart(raw), event };
          }),
      );
    }),
  );
  return perLeague.flat();
}

/** One event by ticker, or null when Kalshi can't be reached. */
export async function kalshiEvent(ticker: string, get: GetJson = getJson): Promise<MarketEvent | null> {
  try {
    const data = await get(`${BASE}/events/${encodeURIComponent(ticker)}?with_nested_markets=true`);
    const event = withMarkets([{ ...data.event, markets: data.event.markets ?? data.markets }])[0];
    return event ? await withTeamImages(event, get) : null;
  } catch {
    return null;
  }
}

/** A live market by ticker, with its event. Null when Kalshi can't be reached or it isn't found. */
export async function kalshiMarket(
  ticker: string,
  get: GetJson = getJson,
): Promise<{ event: MarketEvent; outcome: Outcome } | null> {
  try {
    const { market } = await get(`${BASE}/markets/${encodeURIComponent(ticker)}`);
    const event = await kalshiEvent(market.event_ticker, get);
    const outcome = event?.outcomes.find((o) => o.id === `KALSHI:${ticker}`);
    return event && outcome ? { event, outcome } : null;
  } catch {
    return null;
  }
}
