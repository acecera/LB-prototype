export type Venue = "Kalshi" | "Polymarket US";

export interface Outcome {
  id: string;
  name: string;
  chance: number;
  yesPrice: number;
  noPrice: number;
  previous: number;
  volume: number;
  volume24h: number | null;
  closeTime: string;
  result: "yes" | "no" | null;
  /** The outcome's own image, such as a team logo. */
  image?: string;
}

export interface MarketEvent {
  id: string;
  venue: Venue;
  title: string;
  subtitle: string;
  category: string;
  oneWinner: boolean;
  image?: string;
  outcomes: Outcome[];
  /** Total 24h volume, kept when the outcome list is trimmed. */
  volume24h?: number;
}

const num = (value: string | number | null | undefined): number => Number(value ?? 0);

// Raw shapes: only the fields we read, as the public APIs return them.
export interface KalshiMarket {
  ticker: string;
  yes_sub_title: string;
  yes_ask_dollars: string;
  no_ask_dollars: string;
  last_price_dollars: string;
  previous_price_dollars: string;
  volume_fp: string;
  volume_24h_fp: string;
  close_time: string;
  occurrence_datetime?: string;
  status: string;
  result: string;
}

export interface KalshiEvent {
  event_ticker: string;
  series_ticker?: string;
  title: string;
  sub_title: string;
  category: string;
  mutually_exclusive: boolean;
  markets: KalshiMarket[];
}

const kalshiImage = (series: string) => `https://assets.kalshi.com/series-images-webp/${series}.webp`;

export function fromKalshiEvent(event: KalshiEvent): MarketEvent {
  return {
    id: `KALSHI:${event.event_ticker}`,
    venue: "Kalshi",
    title: event.title,
    subtitle: event.sub_title,
    category: event.category,
    oneWinner: event.mutually_exclusive,
    image: kalshiImage(event.series_ticker ?? event.event_ticker.split("-")[0]),
    outcomes: event.markets.map((m) => ({
      id: `KALSHI:${m.ticker}`,
      name: m.yes_sub_title,
      chance: num(m.last_price_dollars),
      yesPrice: num(m.yes_ask_dollars),
      noPrice: num(m.no_ask_dollars),
      previous: num(m.previous_price_dollars),
      volume: num(m.volume_fp),
      volume24h: num(m.volume_24h_fp),
      closeTime: m.close_time,
      result: m.result === "yes" || m.result === "no" ? m.result : null,
    })),
  };
}

export interface PolymarketSide {
  description: string;
  price: string | null;
  long: boolean;
}

export interface PolymarketUsMarket {
  slug: string;
  question: string;
  title: string;
  category: string;
  endDate: string;
  status: string;
  image?: string;
  marketSides: PolymarketSide[];
}

/**
 * Polymarket US lists `outcomes` and `outcomePrices` in no fixed order, so reading YES by
 * position gives wrong chances. `marketSides` labels each side: read YES from there.
 */
export function polymarketYesPrice(market: Pick<PolymarketUsMarket, "marketSides">): number | null {
  const yes = market.marketSides.find((side) => side.description === "Yes");
  return yes?.price == null ? null : num(yes.price);
}

export interface PolymarketOutcome {
  id: string;
  venue: Venue;
  question: string;
  name: string;
  category: string;
  chance: number | null;
  endDate: string;
  image?: string;
}

export function fromPolymarketUs(market: PolymarketUsMarket): PolymarketOutcome {
  return {
    id: `POLYMARKET_US:${market.slug}`,
    venue: "Polymarket US",
    question: market.question,
    name: market.title,
    category: market.category,
    chance: polymarketYesPrice(market),
    endDate: market.endDate,
    image: market.image,
  };
}
