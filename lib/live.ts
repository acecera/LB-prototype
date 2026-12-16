import type { MarketEvent, Outcome } from "./markets";

export type League = "NFL" | "NBA" | "NHL";

/** Kalshi's game series for each league. */
export const GAME_SERIES: Record<League, string> = { NFL: "KXNFLGAME", NBA: "KXNBAGAME", NHL: "KXNHLGAME" };

export interface Score {
  status: "upcoming" | "live" | "final";
  start: string;
  away?: number;
  home?: number;
}

export interface LiveGame {
  league: League;
  /** Kalshi's game key, e.g. 26DEC16GSWIND: date, then away and home team codes. */
  key: string;
  event: MarketEvent;
  /** Estimated from Kalshi; Sportradar's score, when there is one, has the exact start. */
  start?: string;
  score?: Score;
}

interface SportradarTeam {
  alias: string;
}

export interface SportradarGame {
  status: string;
  scheduled: string;
  home: SportradarTeam;
  away: SportradarTeam;
  home_points?: number;
  away_points?: number;
  scoring?: { home_points?: number; away_points?: number };
}

// Where Sportradar's team code differs from Kalshi's.
const KALSHI_CODES: Partial<Record<League, Record<string, string>>> = { NFL: { LA: "LAR" } };

const dateParts = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "2-digit", month: "short", day: "2-digit" });

/** A date as it starts Kalshi's game keys: 26DEC16, in New York time. */
export function keyDate(date: Date): string {
  const part = (type: string) => dateParts.formatToParts(date).find((p) => p.type === type)?.value ?? "";
  return `${part("year")}${part("month").toUpperCase()}${part("day")}`;
}

export function gameKey(league: League, game: SportradarGame): string {
  const code = (alias: string) => KALSHI_CODES[league]?.[alias] ?? alias;
  return `${keyDate(new Date(game.scheduled))}${code(game.away.alias)}${code(game.home.alias)}`;
}

const STATUS: Record<string, Score["status"]> = { inprogress: "live", halftime: "live", complete: "final", closed: "final" };

export function scoreFrom(game: SportradarGame): Score {
  const status = STATUS[game.status] ?? "upcoming";
  if (status === "upcoming") return { status, start: game.scheduled };
  return {
    status,
    start: game.scheduled,
    away: game.away_points ?? game.scoring?.away_points ?? 0,
    home: game.home_points ?? game.scoring?.home_points ?? 0,
  };
}

/** Sportradar's "current week" stays on a finished week until the next one begins: move on when it's over. */
export const needsNextNflWeek = (games: { status: string }[]) =>
  games.length > 0 && games.every((g) => STATUS[g.status] === "final");

/** [away, home]: the team whose market code starts the game key is the away team. */
export function sides(event: MarketEvent): [Outcome, Outcome] {
  const teams = event.id.split("-")[1]?.slice(7) ?? "";
  const [a, b] = event.outcomes;
  const codeOf = (o: Outcome) => o.id.slice(o.id.lastIndexOf("-") + 1);
  return teams.startsWith(codeOf(b)) && !teams.startsWith(codeOf(a)) ? [b, a] : [a, b];
}

const GAME_LENGTH_MS = 3 * 60 * 60 * 1000;

/** Kalshi expects game markets to end three hours after the start in all three leagues. */
export function kalshiStart(event: { markets: { occurrence_datetime?: string }[] }): string | undefined {
  const end = event.markets[0]?.occurrence_datetime;
  return end ? new Date(new Date(end).getTime() - GAME_LENGTH_MS).toISOString() : undefined;
}

export const startOf = (game: LiveGame) => game.score?.start ?? game.start;

export interface Groups {
  live: LiveGame[];
  today: LiveGame[];
  final: LiveGame[];
  upcoming: LiveGame[];
}

/** Live now, later today, finished today, and the days ahead, each in start order. */
export function groupGames(games: LiveGame[], now: Date): Groups {
  const today = keyDate(now);
  const order = (g: LiveGame) => startOf(g) ?? `~${g.key}`;
  const groups: Groups = { live: [], today: [], final: [], upcoming: [] };
  for (const game of [...games].sort((a, b) => (order(a) < order(b) ? -1 : 1))) {
    if (game.score?.status === "live") groups.live.push(game);
    else if (game.score?.status === "final") groups.final.push(game);
    else if (game.key.startsWith(today)) groups.today.push(game);
    else groups.upcoming.push(game);
  }
  return groups;
}
