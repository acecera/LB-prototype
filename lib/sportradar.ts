import { gameKey, needsNextNflWeek, scoreFrom, type League, type Score, type SportradarGame } from "./live";

const BASE = "https://api.sportradar.com";

type GetJson = (url: string) => Promise<any>;

/** Scores change by the minute: Next keeps each answer for 60 seconds, so a sport costs at most one call a minute. */
const getJson: GetJson = async (url) => {
  const res = await fetch(url, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error(`Sportradar ${res.status}`);
  return res.json();
};

/** Today in New York, as Sportradar's daily schedule path: 2026/12/16. */
const dayPath = (now: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(now).replaceAll("-", "/");

async function nflGames(key: string, get: GetJson): Promise<SportradarGame[]> {
  const current = await get(`${BASE}/nfl/official/trial/v7/en/games/current_week/schedule.json?api_key=${key}`);
  if (!needsNextNflWeek(current.week.games)) return current.week.games;
  const next = await get(
    `${BASE}/nfl/official/trial/v7/en/games/${current.year}/${current.type}/${current.week.sequence + 1}/schedule.json?api_key=${key}`,
  );
  return next.week.games;
}

/**
 * Scores for today's NBA and NHL games and this NFL week, by Kalshi's game key.
 * Empty without a key (SPORTRADAR_API_KEY); a league that fails is left out.
 */
export async function sportradarScores(
  key = process.env.SPORTRADAR_API_KEY,
  now = new Date(),
  get: GetJson = getJson,
): Promise<Map<string, Score>> {
  const scores = new Map<string, Score>();
  if (!key) return scores;
  const day = dayPath(now);
  const leagues: [League, () => Promise<SportradarGame[]>][] = [
    ["NBA", async () => (await get(`${BASE}/nba/trial/v8/en/games/${day}/schedule.json?api_key=${key}`)).games],
    ["NHL", async () => (await get(`${BASE}/nhl/trial/v7/en/games/${day}/schedule.json?api_key=${key}`)).games],
    ["NFL", () => nflGames(key, get)],
  ];
  await Promise.all(
    leagues.map(async ([league, load]) => {
      try {
        for (const game of await load()) scores.set(gameKey(league, game), scoreFrom(game));
      } catch {
        // This league's scores are left out.
      }
    }),
  );
  return scores;
}
