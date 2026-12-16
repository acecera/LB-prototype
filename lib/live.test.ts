import { describe, expect, it } from "vitest";
import { gameKey, groupGames, kalshiStart, needsNextNflWeek, scoreFrom, sides, startOf, type LiveGame } from "./live";
import type { MarketEvent } from "./markets";

const srGame = (over: Record<string, unknown> = {}) => ({
  status: "inprogress",
  scheduled: "2026-12-17T00:00:00+00:00",
  home: { alias: "IND", name: "Indiana Pacers" },
  away: { alias: "GSW", name: "Golden State Warriors" },
  home_points: 54,
  away_points: 50,
  ...over,
});

describe("gameKey", () => {
  it("builds Kalshi's game key from the date in New York time and the teams, away first", () => {
    expect(gameKey("NBA", srGame())).toBe("26DEC16GSWIND");
  });

  it("uses Kalshi's team codes where Sportradar's differ", () => {
    const rams = srGame({ scheduled: "2026-12-20T21:25:00+00:00", away: { alias: "DAL" }, home: { alias: "LA" } });
    expect(gameKey("NFL", rams)).toBe("26DEC20DALLAR");
  });
});

describe("scoreFrom", () => {
  it("reads a game in progress with its points", () => {
    expect(scoreFrom(srGame())).toEqual({ status: "live", start: "2026-12-17T00:00:00+00:00", away: 50, home: 54 });
  });

  it("reads NFL points from the scoring block", () => {
    const nfl = srGame({ status: "closed", home_points: undefined, away_points: undefined, scoring: { home_points: 9, away_points: 10 } });
    expect(scoreFrom(nfl)).toMatchObject({ status: "final", away: 10, home: 9 });
  });

  it("has no points before the game starts", () => {
    const later = srGame({ status: "scheduled", home_points: undefined, away_points: undefined });
    expect(scoreFrom(later)).toEqual({ status: "upcoming", start: "2026-12-17T00:00:00+00:00" });
  });

  it("treats halftime as live and complete as final", () => {
    expect(scoreFrom(srGame({ status: "halftime" })).status).toBe("live");
    expect(scoreFrom(srGame({ status: "complete" })).status).toBe("final");
  });
});

describe("kalshiStart", () => {
  it("is three hours before Kalshi's expected end of the game", () => {
    expect(kalshiStart({ markets: [{ occurrence_datetime: "2026-12-17T03:30:00Z" }] })).toBe("2026-12-17T00:30:00.000Z");
  });

  it("is unknown without one", () => {
    expect(kalshiStart({ markets: [{}] })).toBeUndefined();
  });
});

describe("startOf", () => {
  it("prefers Sportradar's start time over Kalshi's estimate", () => {
    const base = { league: "NBA" as const, key: "26DEC16AAABBB", event: event("KXNBAGAME-26DEC16AAABBB", ["A", "B"]) };
    expect(startOf({ ...base, start: "2026-12-17T00:00:00Z" })).toBe("2026-12-17T00:00:00Z");
    expect(startOf({ ...base, start: "2026-12-17T00:00:00Z", score: { status: "upcoming", start: "2026-12-17T00:10:00Z" } })).toBe(
      "2026-12-17T00:10:00Z",
    );
    expect(startOf(base)).toBeUndefined();
  });
});

describe("needsNextNflWeek", () => {
  it("moves on once every game of the week is over", () => {
    expect(needsNextNflWeek([{ status: "closed" }, { status: "closed" }])).toBe(true);
    expect(needsNextNflWeek([{ status: "closed" }, { status: "scheduled" }])).toBe(false);
    expect(needsNextNflWeek([])).toBe(false);
  });
});

const outcome = (id: string) => ({
  id, name: id, chance: 0.5, yesPrice: 0.5, noPrice: 0.5, previous: 0.5, volume: 0, volume24h: 0, closeTime: "", result: null,
});

const event = (ticker: string, markets: string[]): MarketEvent => ({
  id: `KALSHI:${ticker}`, venue: "Kalshi", title: ticker, subtitle: "", category: "Sports", oneWinner: true,
  outcomes: markets.map((m) => outcome(`KALSHI:${ticker}-${m}`)),
});

describe("sides", () => {
  it("tells the away team from the home team by the market codes", () => {
    const [away, home] = sides(event("KXNHLGAME-26DEC16SJVGK", ["VGK", "SJ"]));
    expect(away.id).toBe("KALSHI:KXNHLGAME-26DEC16SJVGK-SJ");
    expect(home.id).toBe("KALSHI:KXNHLGAME-26DEC16SJVGK-VGK");
  });
});

describe("groupGames", () => {
  const game = (key: string, score?: LiveGame["score"]): LiveGame => ({
    league: "NBA",
    key,
    event: event(`KXNBAGAME-${key}`, ["A", "B"]),
    score,
  });
  const now = new Date("2026-12-17T01:00:00Z"); // Dec 16, 8 PM in New York

  it("sorts games into live now, later today, final today and upcoming", () => {
    const groups = groupGames(
      [
        game("26DEC16AAABBB", { status: "live", start: "2026-12-17T00:00:00Z", away: 10, home: 12 }),
        game("26DEC16CCCDDD", { status: "upcoming", start: "2026-12-17T03:00:00Z" }),
        game("26DEC16EEEFFF", { status: "final", start: "2026-12-16T22:00:00Z", away: 99, home: 100 }),
        game("26DEC18GGGHHH", { status: "upcoming", start: "2026-12-19T00:00:00Z" }),
        game("26DEC16IIIJJJ"),
        { ...game("26DEC16KKKLLL"), start: "2026-12-17T02:00:00Z" },
      ],
      now,
    );
    expect(groups.live.map((g) => g.key)).toEqual(["26DEC16AAABBB"]);
    expect(groups.today.map((g) => g.key)).toEqual(["26DEC16KKKLLL", "26DEC16CCCDDD", "26DEC16IIIJJJ"]);
    expect(groups.final.map((g) => g.key)).toEqual(["26DEC16EEEFFF"]);
    expect(groups.upcoming.map((g) => g.key)).toEqual(["26DEC18GGGHHH"]);
  });
});
