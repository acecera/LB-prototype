import type { FeedCard } from "./feed";
import { game, parseProp } from "./game";

/** What a card's front shows: the player for a prop, the matchup for a game line, else the market. */
export type Subject =
  | { kind: "player"; name: string; code: string; team: string }
  | { kind: "game" }
  | { kind: "market"; image?: string };

const GAME_KEY = game.id.split("-")[1];

/** Whether a market belongs to the game in the snapshot (its event ticker ends in the game's key). */
export function isGameMarket(eventId: string): boolean {
  return eventId.endsWith(`-${GAME_KEY}`);
}

export function subjectOf(card: FeedCard): Subject {
  if (!isGameMarket(card.eventId)) return { kind: "market", image: card.image };
  const prop = parseProp(card.outcome);
  if (!prop) return { kind: "game" };
  const code = card.pick.marketId.split("-")[2];
  return { kind: "player", name: prop.player, code, team: code.slice(0, 3) };
}
