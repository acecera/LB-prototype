import { describe, expect, it } from "vitest";
import { fromKalshiEvent, fromPolymarketUs, polymarketYesPrice } from "./markets";

const kalshiEvent = {
  event_ticker: "KXNEXTSPEAKER-31",
  title: "Who will be the next Speaker of the House?",
  sub_title: "Before 2031",
  category: "Elections",
  mutually_exclusive: true,
  markets: [
    {
      ticker: "KXNEXTSPEAKER-31-HJEF",
      yes_sub_title: "Hakeem Jeffries",
      yes_ask_dollars: "0.9960",
      no_ask_dollars: "0.0050",
      last_price_dollars: "0.9960",
      previous_price_dollars: "0.9950",
      volume_fp: "1820674.47",
      volume_24h_fp: "13890.87",
      close_time: "2031-01-01T15:00:00Z",
      status: "active",
      result: "",
    },
  ],
};

describe("fromKalshiEvent", () => {
  it("names each market by exchange and ticker", () => {
    const event = fromKalshiEvent(kalshiEvent);
    expect(event.id).toBe("KALSHI:KXNEXTSPEAKER-31");
    expect(event.venue).toBe("Kalshi");
    expect(event.outcomes[0].id).toBe("KALSHI:KXNEXTSPEAKER-31-HJEF");
  });
  it("reads prices and volumes as numbers", () => {
    const [jeffries] = fromKalshiEvent(kalshiEvent).outcomes;
    expect(jeffries.name).toBe("Hakeem Jeffries");
    expect(jeffries.chance).toBe(0.996);
    expect(jeffries.yesPrice).toBe(0.996);
    expect(jeffries.noPrice).toBe(0.005);
    expect(jeffries.previous).toBe(0.995);
    expect(jeffries.volume24h).toBeCloseTo(13890.87);
  });
  it("shows Kalshi's image for the event's series", () => {
    expect(fromKalshiEvent({ ...kalshiEvent, series_ticker: "KXSPEAKER" }).image).toBe(
      "https://assets.kalshi.com/series-images-webp/KXSPEAKER.webp",
    );
  });

  it("takes the series from the event ticker when it isn't given", () => {
    expect(fromKalshiEvent(kalshiEvent).image).toBe("https://assets.kalshi.com/series-images-webp/KXNEXTSPEAKER.webp");
  });

  it("leaves the result empty until the market settles", () => {
    expect(fromKalshiEvent(kalshiEvent).outcomes[0].result).toBeNull();
  });
});

const whitecaps = {
  id: 7974,
  slug: "tec-mls-winner-2026-11-07-vwh",
  question: "Major League Soccer Champion",
  title: "Vancouver Whitecaps FC",
  category: "sports",
  endDate: "2027-01-01T21:20:09Z",
  status: "MARKET_STATUS_OPEN",
  image: "https://example.test/vwh.png",
  outcomes: '["No","Yes"]',
  outcomePrices: '["0.7390","0.264"]',
  marketSides: [
    { description: "Yes", price: "0.7390", long: true },
    { description: "No", price: "0.264", long: false },
  ],
};

describe("polymarketYesPrice", () => {
  it("reads YES from marketSides, not from the order of outcomes", () => {
    expect(polymarketYesPrice(whitecaps)).toBe(0.739);
  });
  it("is null when the market has no YES side", () => {
    expect(polymarketYesPrice({ ...whitecaps, marketSides: [] })).toBeNull();
  });
});

describe("fromPolymarketUs", () => {
  it("names the market by exchange and slug", () => {
    const market = fromPolymarketUs(whitecaps);
    expect(market.id).toBe("POLYMARKET_US:tec-mls-winner-2026-11-07-vwh");
    expect(market.venue).toBe("Polymarket US");
    expect(market.name).toBe("Vancouver Whitecaps FC");
    expect(market.chance).toBe(0.739);
  });
});
