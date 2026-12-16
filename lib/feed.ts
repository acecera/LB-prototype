import { catalog } from "./catalog";
import type { MarketEvent, Outcome, Venue } from "./markets";
import type { Leg } from "./slip";

export type Side = "YES" | "NO";

export interface Trader {
  name: string;
  handle: string;
  city: string;
}

export interface Pick {
  id: string;
  marketId: string;
  side: Side;
  /** The price of the side picked, when it was picked (0–1). */
  pickedAt: number;
  reason: string;
  trader: Trader;
  likes: number;
}

export interface FeedCard {
  pick: Pick;
  eventId: string;
  image?: string;
  venue: Venue;
  category: string;
  question: string;
  outcome: string;
  /** The chance of the side picked. */
  chance: number;
  yesPrice: number;
  noPrice: number;
  last: number;
  previous: number;
  volume: number;
  volume24h: number | null;
  closeTime: string;
  /** Every leg of a multi-leg pick; absent for a single pick. */
  legs?: Leg[];
  /** What a play pays if the pick hits, for picks made from the slip. */
  payout?: { stake: number; payout: number; profit: number };
}

/** A feed card for a pick on any market, saved or live. */
export function cardFrom(pick: Pick, event: Omit<MarketEvent, "outcomes">, outcome: Outcome): FeedCard {
  return {
    pick,
    eventId: event.id,
    image: event.image,
    venue: event.venue,
    category: event.category,
    question: event.title,
    outcome: outcome.name,
    chance: pick.side === "YES" ? outcome.chance : 1 - outcome.chance,
    yesPrice: outcome.yesPrice,
    noPrice: outcome.noPrice,
    last: outcome.chance,
    previous: outcome.previous,
    volume: outcome.volume,
    volume24h: outcome.volume24h,
    closeTime: outcome.closeTime,
  };
}

/** A feed card for a pick on a market in the saved sample. */
export function toCard(pick: Pick): FeedCard | null {
  const entry = catalog.get(pick.marketId);
  return entry ? cardFrom(pick, entry.event, entry.outcome) : null;
}
