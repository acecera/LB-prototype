import { fromKalshiEvent, type KalshiEvent, type MarketEvent } from "./markets";

const BASE = "https://api.elections.kalshi.com/trade-api/v2";

type GetJson = (url: string) => Promise<any>;

/** Kalshi's public API, cached by Next for five minutes. */
const getJson: GetJson = async (url) => {
  const res = await fetch(url, { next: { revalidate: 300 } });
  if (!res.ok) throw new Error(`Kalshi ${res.status}`);
  return res.json();
};

const withMarkets = (events: KalshiEvent[]) => events.filter((e) => e.markets?.length).map(fromKalshiEvent);

/** Open events, 200 a page. Keeps whatever pages arrived; empty when Kalshi can't be reached. */
export async function openKalshiEvents(get: GetJson = getJson, pages = 3): Promise<MarketEvent[]> {
  const events: KalshiEvent[] = [];
  let cursor = "";
  for (let i = 0; i < pages; i++) {
    const params = new URLSearchParams({ status: "open", with_nested_markets: "true", mve_filter: "exclude", limit: "200" });
    if (cursor) params.set("cursor", cursor);
    try {
      const page = await get(`${BASE}/events?${params}`);
      events.push(...page.events);
      cursor = page.cursor;
    } catch {
      break;
    }
    if (!cursor) break;
  }
  return withMarkets(events);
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
