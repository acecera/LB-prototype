import { describe, expect, it } from "vitest";
import kalshi from "@/data/kalshi.json";
import { kalshiEvent, kalshiExplore } from "./kalshi-live";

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

// Fake Kalshi: series lists by category, one open event per series.
function fakeKalshi(series: Record<string, [string, number][]>, failing: string[] = []) {
  const urls: string[] = [];
  const get = async (url: string) => {
    urls.push(url);
    const params = new URL(url).searchParams;
    if (url.includes("/series?")) {
      const category = params.get("category")!;
      if (failing.includes(category)) throw new Error("down");
      return { series: (series[category] ?? []).map(([ticker, volume]) => ({ ticker, volume_fp: String(volume) })) };
    }
    const ticker = params.get("series_ticker")!;
    return { events: [eventFor(ticker, ticker === "BIG" ? 40 : 3)], cursor: "" };
  };
  return { get, urls };
}

const titles = (events: { title: string }[]) => events.map((e) => e.title).sort();

describe("kalshiExplore", () => {
  it("takes each tab's most traded series across its Kalshi categories", async () => {
    const series: Record<string, [string, number][]> = {
      Entertainment: Array.from({ length: 6 }, (_, i): [string, number] => [`ENT${i}`, 100 - i]),
      Social: [["SOC0", 99.5], ["SOC1", 1], ["SOC2", 0.5]],
    };
    const { get } = fakeKalshi(series);
    const events = await kalshiExplore(get);
    expect(titles(events)).toEqual(
      ["ENT0", "ENT1", "ENT2", "ENT3", "ENT4", "ENT5", "SOC0", "SOC1"].map((t) => `${t} event`),
    );
  });

  it("asks for open events with their markets, two per series", async () => {
    const { get, urls } = fakeKalshi({ Crypto: [["BTC", 5]] });
    await kalshiExplore(get);
    const call = urls.find((u) => u.includes("series_ticker=BTC"))!;
    expect(call).toContain("status=open");
    expect(call).toContain("with_nested_markets=true");
    expect(call).toContain("limit=2");
  });

  it("keeps an event's six likeliest outcomes and its full 24h volume", async () => {
    const { get } = fakeKalshi({ Crypto: [["BIG", 5]] });
    const [big] = await kalshiExplore(get);
    expect(big.outcomes).toHaveLength(6);
    expect(big.outcomes[0].name).toBe("BIG outcome 39");
    expect(big.volume24h).toBe(400);
  });

  it("skips categories Kalshi fails on", async () => {
    const { get } = fakeKalshi({ Crypto: [["BTC", 5]], Mentions: [["SAY", 9]] }, ["Mentions"]);
    expect(titles(await kalshiExplore(get))).toEqual(["BTC event"]);
  });

  it("returns nothing when Kalshi can't be reached", async () => {
    expect(await kalshiExplore(async () => { throw new Error("down"); })).toEqual([]);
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
