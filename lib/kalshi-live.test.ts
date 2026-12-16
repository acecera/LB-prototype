import { describe, expect, it } from "vitest";
import kalshi from "@/data/kalshi.json";
import { kalshiEvent, kalshiExplore, kalshiGames, kalshiMarket } from "./kalshi-live";

const speaker = kalshi.events[1];

// One fake event per series ticker, with as many markets as asked.
const eventFor = (series: string, n = 3) => ({
  ...speaker,
  event_ticker: `${series}-1`,
  title: `${series} event`,
  markets: Array.from({ length: n }, (_, i) => ({
    ...speaker.markets[0],
    ticker: `${series}-M${i}`,
    yes_sub_title: `${series} outcome ${i}`,
    last_price_dollars: String((i + 1) / 100),
    volume_24h_fp: "10",
  })),
});

// Fake Kalshi: series lists by category, one open event per series unless the series is listed as closed.
function fakeKalshi(series: Record<string, [string, number][]>, options: { failing?: string[]; closed?: string[] } = {}) {
  const urls: string[] = [];
  const categoryOf = new Map<string, string>();
  let inFlight = 0;
  let maxInFlight = 0;
  const get = async (url: string) => {
    urls.push(url);
    inFlight++;
    maxInFlight = Math.max(maxInFlight, inFlight);
    await new Promise((r) => setTimeout(r, 1));
    inFlight--;
    const params = new URL(url).searchParams;
    if (url.includes("/series?")) {
      const category = params.get("category")!;
      if (options.failing?.includes(category)) throw new Error("down");
      for (const [ticker] of series[category] ?? []) categoryOf.set(ticker, category);
      return { series: (series[category] ?? []).map(([ticker, volume]) => ({ ticker, volume_fp: String(volume) })) };
    }
    if (url.includes("/metadata")) {
      const eventTicker = url.split("/events/")[1].split("/")[0];
      return { market_details: [{ market_ticker: `${eventTicker.replace(/-1$/, "")}-M0`, image_url: `https://img/${eventTicker}.webp` }] };
    }
    const ticker = params.get("series_ticker")!;
    if (options.closed?.includes(ticker)) return { events: [], cursor: "" };
    return { events: [{ ...eventFor(ticker, ticker === "BIG" ? 40 : 3), category: categoryOf.get(ticker) ?? "Elections" }], cursor: "" };
  };
  return { get, urls, maxInFlight: () => maxInFlight };
}

const titles = (events: { title: string }[]) => events.map((e) => e.title).sort();
const named = (prefix: string, n: number, from = 0) =>
  Array.from({ length: n }, (_, i): [string, number] => [`${prefix}${String(from + i).padStart(2, "0")}`, 1000 - from - i]);

describe("kalshiExplore", () => {
  it("goes down each tab's series by volume, across its Kalshi categories, until it has 12 events", async () => {
    const { get, urls } = fakeKalshi(
      { Entertainment: named("E", 10), Social: named("S", 10, 10) },
      { closed: ["E01"] },
    );
    const events = await kalshiExplore(get);
    const expected = ["E00", "E02", "E03", "E04", "E05", "E06", "E07", "E08", "E09", "S10", "S11", "S12"];
    expect(titles(events)).toEqual(expected.map((t) => `${t} event`));
    expect(urls.some((u) => u.includes("series_ticker=S13"))).toBe(false);
  });

  it("tries at most 40 series a tab", async () => {
    const closed = named("C", 50).map(([t]) => t);
    const { get, urls } = fakeKalshi({ Crypto: named("C", 50) }, { closed });
    expect(await kalshiExplore(get)).toEqual([]);
    expect(urls.filter((u) => u.includes("series_ticker=C"))).toHaveLength(40);
  });

  it("asks for open events with their markets, two per series", async () => {
    const { get, urls } = fakeKalshi({ Crypto: [["BTC", 5]] });
    await kalshiExplore(get);
    const call = urls.find((u) => u.includes("series_ticker=BTC"))!;
    expect(call).toContain("status=open");
    expect(call).toContain("with_nested_markets=true");
    expect(call).toContain("limit=2");
  });

  it("makes at most two calls to Kalshi at once", async () => {
    const all = Object.fromEntries(["Sports", "Crypto", "Mentions", "Economics"].map((c) => [c, named(c, 12)]));
    const fake = fakeKalshi(all);
    await kalshiExplore(fake.get, 1);
    expect(fake.maxInFlight()).toBeLessThanOrEqual(2);
  });

  it("retries a refused call up to three times", async () => {
    const fake = fakeKalshi({ Crypto: [["BTC", 5]] });
    let refusals = 0;
    const events = await kalshiExplore(async (url) => {
      if (url.includes("series_ticker=BTC") && refusals < 3) {
        refusals++;
        throw new Error("Kalshi 429");
      }
      return fake.get(url);
    }, 1);
    expect(titles(events)).toEqual(["BTC event"]);
  });

  it("adds each team's image to Sports events", async () => {
    const { get } = fakeKalshi({ Sports: [["NBA", 5]] });
    const [game] = await kalshiExplore(get, 1);
    expect(game.outcomes.find((o) => o.id === "KALSHI:NBA-M0")?.image).toBe("https://img/NBA-1.webp");
  });

  it("doesn't look up images for other categories", async () => {
    const { get, urls } = fakeKalshi({ Crypto: [["BTC", 5]] });
    await kalshiExplore(get, 1);
    expect(urls.some((u) => u.includes("/metadata"))).toBe(false);
  });

  it("keeps an event's six likeliest outcomes and its full 24h volume", async () => {
    const { get } = fakeKalshi({ Crypto: [["BIG", 5]] });
    const [big] = await kalshiExplore(get);
    expect(big.outcomes).toHaveLength(6);
    expect(big.outcomes[0].name).toBe("BIG outcome 39");
    expect(big.volume24h).toBe(400);
  });

  it("skips categories Kalshi fails on", async () => {
    const { get } = fakeKalshi({ Crypto: [["BTC", 5]], Mentions: [["SAY", 9]] }, { failing: ["Mentions"] });
    expect(titles(await kalshiExplore(get))).toEqual(["BTC event"]);
  });

  it("returns nothing when Kalshi can't be reached", async () => {
    expect(await kalshiExplore(async () => { throw new Error("down"); }, 1)).toEqual([]);
  });
});

describe("kalshiEvent", () => {
  it("reads one event, with markets nested or alongside", async () => {
    const nested = await kalshiEvent("KXNEXTSPEAKER-31", async () => ({ event: speaker }));
    const alongside = await kalshiEvent("KXNEXTSPEAKER-31", async () => ({ event: { ...speaker, markets: undefined }, markets: speaker.markets }));
    expect(nested?.outcomes).toHaveLength(speaker.markets.length);
    expect(alongside?.outcomes).toHaveLength(speaker.markets.length);
  });

  it("returns null when Kalshi can't be reached", async () => {
    expect(await kalshiEvent("X", async () => { throw new Error("down"); })).toBeNull();
  });
});

describe("kalshiMarket", () => {
  it("finds a market's outcome inside its event", async () => {
    const market = speaker.markets[2];
    const found = await kalshiMarket(market.ticker, async (url) =>
      url.includes("/markets/") ? { market: { ...market, event_ticker: speaker.event_ticker } } : { event: speaker },
    );
    expect(found?.event.title).toBe(speaker.title);
    expect(found?.outcome.id).toBe(`KALSHI:${market.ticker}`);
  });

  it("returns null when Kalshi can't be reached", async () => {
    expect(await kalshiMarket("X", async () => { throw new Error("down"); })).toBeNull();
  });
});

describe("kalshiGames", () => {
  it("gets each league's open games with team logos, keyed by date and teams", async () => {
    const urls: string[] = [];
    const games = await kalshiGames(async (url) => {
      urls.push(url);
      if (url.includes("/metadata")) {
        const ticker = url.split("/events/")[1].split("/")[0];
        return { market_details: [{ market_ticker: `${ticker}-GSW`, image_url: "https://img/gsw.webp" }] };
      }
      const series = new URL(url).searchParams.get("series_ticker")!;
      const ticker = `${series}-26DEC16GSWIND`;
      return {
        events: [{ ...speaker, category: "Sports", event_ticker: ticker, markets: [{ ...speaker.markets[0], ticker: `${ticker}-GSW` }] }],
      };
    }, 1);
    expect(games.map((g) => [g.league, g.key])).toEqual([
      ["NFL", "26DEC16GSWIND"],
      ["NBA", "26DEC16GSWIND"],
      ["NHL", "26DEC16GSWIND"],
    ]);
    expect(games[1].event.outcomes[0].image).toBe("https://img/gsw.webp");
    expect(urls.filter((u) => u.includes("series_ticker=")).every((u) => u.includes("status=open"))).toBe(true);
  });
});
