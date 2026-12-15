import data from "@/data/game-sascle.json";

export type Stat = "points" | "rebounds" | "assists" | "threes";
export const STATS: Stat[] = ["points", "rebounds", "assists", "threes"];
export const STAT_LABEL: Record<Stat, string> = {
  points: "Points",
  rebounds: "Rebounds",
  assists: "Assists",
  threes: "Threes",
};

export interface Team {
  alias: string;
  market: string;
  name: string;
  points: number;
  logo: string;
  color: string;
  record: string;
  streak: string;
  confRank: number;
  conference: string;
  home?: string;
  road?: string;
  last10?: string;
}

export interface Prop {
  id: string;
  line: number;
  chance: number;
  previous: number;
  yesPrice: number;
  noPrice: number;
}

export interface PlayerProps {
  name: string;
  code: string;
  team: string;
  color: string;
  stats: Record<Stat, Prop[]>;
}

/** The Kalshi event whose details carry a photo for every player with a prop. */
export const PHOTO_EVENT = data.props.points.event_ticker;

export const game = data as unknown as {
  id: string;
  status: string;
  scheduled: string;
  home: Team;
  away: Team;
};

/** "Victor Wembanyama: 30+" → { player: "Victor Wembanyama", line: 30 }. */
export function parseProp(title: string): { player: string; line: number } | null {
  const match = /^(.+): (\d+)\+$/.exec(title);
  return match ? { player: match[1], line: Number(match[2]) } : null;
}

/** Which way a price moved since its previous one; null when there is no previous price. */
export function direction(last: number, previous: number): "up" | "down" | "flat" | null {
  if (previous <= 0) return null;
  const moved = Math.round((last - previous) * 1000);
  return moved > 0 ? "up" : moved < 0 ? "down" : "flat";
}

const emptyStats = (): Record<Stat, Prop[]> => ({ points: [], rebounds: [], assists: [], threes: [] });

/** Every player prop in the game, grouped by player and then by stat, lowest line first. */
export function playerProps(): PlayerProps[] {
  const byPlayer = new Map<string, PlayerProps>();
  for (const stat of STATS) {
    for (const market of data.props[stat].markets) {
      const parsed = parseProp(market.yes_sub_title);
      if (!parsed) continue;
      const code = market.ticker.split("-")[2];
      const player =
        byPlayer.get(parsed.player) ??
        byPlayer
          .set(parsed.player, {
            name: parsed.player,
            code,
            team: code.slice(0, 3),
            color: (data.propColors as Record<string, string>)[code] ?? "#232323",
            stats: emptyStats(),
          })
          .get(parsed.player)!;
      player.stats[stat].push({
        id: `KALSHI:${market.ticker}`,
        line: parsed.line,
        chance: Number(market.last_price_dollars),
        previous: Number(market.previous_price_dollars),
        yesPrice: Number(market.yes_ask_dollars),
        noPrice: Number(market.no_ask_dollars),
      });
    }
  }
  for (const player of byPlayer.values()) {
    for (const stat of STATS) player.stats[stat].sort((a, b) => a.line - b.line);
  }
  return [...byPlayer.values()];
}

/** A player's season average for a stat, from Sportradar; null when we have no stats for them. */
export function seasonAverage(name: string, stat: Stat): number | null {
  const player = data.players.find((p) => p.name === name);
  const value = player?.season[stat];
  return typeof value === "number" ? value : null;
}

export interface Line {
  id: string;
  label: string;
  chance: number;
  previous: number;
}

type RawMarket = (typeof data.lines.spread.markets)[number];

const toLine = (market: RawMarket, label: string): Line => ({
  id: `KALSHI:${market.ticker}`,
  label,
  chance: Number(market.last_price_dollars),
  previous: Number(market.previous_price_dollars),
});

/** The game's winner, the away team's spread ladder, and the total-points ladder. */
export function gameLines(): { winner: Line[]; spread: Line[]; total: Line[] } {
  const away = game.away.market;
  const winner = [away, game.home.market].flatMap((team) =>
    data.lines.winner.markets.filter((m) => m.yes_sub_title === team).map((m) => toLine(m, team)),
  );
  const spread = data.lines.spread.markets
    .map((m) => ({ m, over: new RegExp(`^${away} wins by over ([\\d.]+) points$`).exec(m.yes_sub_title) }))
    .filter((x): x is { m: RawMarket; over: RegExpExecArray } => x.over !== null)
    .map(({ m, over }) => ({ line: Number(over[1]), m }))
    .sort((a, b) => a.line - b.line)
    .map(({ line, m }) => toLine(m, `${Math.ceil(line)}+`));
  const total = data.lines.total.markets
    .map((m) => ({ m, over: /^Over ([\d.]+) points$/.exec(m.yes_sub_title) }))
    .filter((x): x is { m: RawMarket; over: RegExpExecArray } => x.over !== null)
    .map(({ m, over }) => ({ line: Number(over[1]), m }))
    .sort((a, b) => a.line - b.line)
    .map(({ line, m }) => toLine(m, `${line}`));
  return { winner, spread, total };
}
