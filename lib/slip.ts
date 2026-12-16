import type { FeedCard, Side } from "./feed";
import { newPick } from "./my-picks";
import type { MarketEvent, Outcome, Venue } from "./markets";
import { browserStorage, readList, writeList, type Storage } from "./storage";

export const MAX_LEGS = 6;
export const DEFAULT_STAKE = 10;
const KEY = "luckbox.slip";

/** One leg of a pick: a side of one market, with the prices it was added at. */
export interface Leg {
  marketId: string;
  eventId: string;
  question: string;
  outcome: string;
  venue: Venue;
  category: string;
  image?: string;
  side: Side;
  yesPrice: number;
  noPrice: number;
  /** The market's YES chance (its last price). */
  yesChance: number;
}

/** A leg for one side of a market, with its prices now. */
export function legFrom(event: Omit<MarketEvent, "outcomes">, outcome: Outcome, side: Side): Leg {
  return {
    marketId: outcome.id,
    eventId: event.id,
    question: event.title,
    outcome: outcome.name,
    venue: event.venue,
    category: event.category,
    image: outcome.image ?? event.image,
    side,
    yesPrice: outcome.yesPrice,
    noPrice: outcome.noPrice,
    yesChance: outcome.chance,
  };
}

export const priceOf = (leg: Leg) => (leg.side === "YES" ? leg.yesPrice : leg.noPrice);
export const chanceOf = (leg: Leg) => (leg.side === "YES" ? leg.yesChance : 1 - leg.yesChance);

export const isFull = (slip: Leg[]) => slip.length >= MAX_LEGS;

/** One leg per market: picking a market again replaces its leg in place. A full slip takes no new markets. */
export function addLeg(slip: Leg[], leg: Leg): Leg[] {
  if (slip.some((l) => l.marketId === leg.marketId)) return slip.map((l) => (l.marketId === leg.marketId ? leg : l));
  return isFull(slip) ? slip : [...slip, leg];
}

export const removeLeg = (slip: Leg[], marketId: string) => slip.filter((l) => l.marketId !== marketId);

export const flipLeg = (slip: Leg[], marketId: string) =>
  slip.map((l) => (l.marketId === marketId ? { ...l, side: l.side === "YES" ? ("NO" as const) : ("YES" as const) } : l));

/** What all the legs cost together: each leg's price multiplied. */
export const combinedPrice = (slip: Leg[]) => slip.reduce((product, leg) => product * priceOf(leg), 1);

/** An estimate of the chance every leg hits, treating the legs as independent. */
export const combinedChance = (slip: Leg[]) => slip.reduce((product, leg) => product * chanceOf(leg), 1);

const cents = (amount: number) => Math.round(amount * 100) / 100;

/** What a play pays if every leg hits: the stake over the combined price, like a sportsbook parlay. */
export function payout(slip: Leg[], stake: number) {
  const price = combinedPrice(slip);
  if (slip.length === 0 || price <= 0) return { stake, payout: 0, profit: 0 };
  const total = cents(stake / price);
  return { stake, payout: total, profit: cents(total - stake) };
}

/** The slip lasts while you browse, in this browser. */
export const loadSlip = (storage: Storage | undefined = browserStorage()) => readList<Leg>(KEY, storage);

export const saveSlip = (slip: Leg[], storage: Storage | undefined = browserStorage()) => writeList(KEY, slip, storage);

/** The feed card for a posted slip: a regular pick for one leg, one card listing every leg otherwise. */
export function cardFromSlip(slip: Leg[], reason: string, stake: number, now: number): FeedCard {
  const [first] = slip;
  const multi = slip.length > 1;
  const pick = newPick({ marketId: first.marketId, side: first.side, reason, price: combinedPrice(slip), now });
  const chance = combinedChance(slip);
  return {
    pick,
    eventId: first.eventId,
    image: first.image,
    venue: first.venue,
    category: first.category,
    question: multi ? `${slip.length}-leg pick` : first.question,
    outcome: multi ? slip.map((l) => l.outcome).join(" · ") : first.outcome,
    chance,
    yesPrice: first.yesPrice,
    noPrice: first.noPrice,
    last: multi ? chance : first.yesChance,
    previous: multi ? chance : first.yesChance,
    volume: 0,
    volume24h: null,
    closeTime: "",
    legs: multi ? slip : undefined,
    payout: payout(slip, stake),
  };
}
