import kalshi from "@/data/kalshi.json";
import polymarketUs from "@/data/polymarket-us.json";
import {
  fromKalshiEvent,
  polymarketYesPrice,
  type KalshiEvent,
  type MarketEvent,
  type Outcome,
  type PolymarketUsMarket,
} from "./markets";

export interface CatalogEntry {
  event: Omit<MarketEvent, "outcomes">;
  outcome: Outcome;
}

const kalshiEvents = [...kalshi.events, ...Object.values(kalshi.game)] as KalshiEvent[];

/** Polymarket US markets in the snapshot, one event each. */
export const polymarketEvents: MarketEvent[] = (polymarketUs.markets as PolymarketUsMarket[]).map(fromPolymarketUsEvent);

/** Every event in the snapshot, Kalshi then Polymarket US. */
export const events: MarketEvent[] = [...kalshiEvents.map(fromKalshiEvent), ...polymarketEvents];

function fromPolymarketUsEvent(market: PolymarketUsMarket): MarketEvent {
  const yes = polymarketYesPrice(market) ?? 0;
  const noSide = market.marketSides.find((side) => side.description === "No");
  const no = noSide?.price == null ? Math.round((1 - yes) * 10000) / 10000 : Number(noSide.price);
  return {
    id: `POLYMARKET_US:${market.slug}`,
    venue: "Polymarket US",
    title: market.question,
    subtitle: "",
    category: market.category,
    oneWinner: false,
    image: market.image,
    outcomes: [
      {
        id: `POLYMARKET_US:${market.slug}`,
        name: market.title,
        chance: yes,
        yesPrice: yes,
        noPrice: no,
        previous: yes,
        volume: 0,
        volume24h: null,
        closeTime: market.endDate,
        result: null,
      },
    ],
  };
}

/** Every outcome by its id (`KALSHI:<ticker>` or `POLYMARKET_US:<slug>`), with its event. */
export const catalog = new Map<string, CatalogEntry>(
  events.flatMap(({ outcomes, ...event }) => outcomes.map((outcome) => [outcome.id, { event, outcome }])),
);
