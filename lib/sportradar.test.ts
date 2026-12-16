import { describe, expect, it } from "vitest";
import { sportradarScores } from "./sportradar";

const game = (status: string, away: string, home: string, scheduled = "2026-12-17T00:00:00+00:00") => ({
  status, scheduled, away: { alias: away }, home: { alias: home }, away_points: 3, home_points: 4,
});

function fakeSportradar(nflWeekDone = false) {
  const urls: string[] = [];
  const get = async (url: string) => {
    urls.push(url);
    if (url.includes("/nba/")) return { games: [game("inprogress", "GSW", "IND")] };
    if (url.includes("/nhl/")) return { games: [game("scheduled", "NYR", "PHI")] };
    if (url.includes("current_week")) {
      return { year: 2026, type: "REG", week: { sequence: 14, games: [game(nflWeekDone ? "closed" : "inprogress", "MIN", "NE", "2026-12-11T01:15:00+00:00")] } };
    }
    return { week: { sequence: 15, games: [game("scheduled", "SF", "LAC", "2026-12-18T01:15:00+00:00")] } };
  };
  return { get, urls };
}

const now = new Date("2026-12-16T21:00:00Z");

describe("sportradarScores", () => {
  it("reads today's NBA and NHL games and this NFL week, keyed like Kalshi's games", async () => {
    const { get, urls } = fakeSportradar();
    const scores = await sportradarScores("test-key", now, get);
    expect(scores.get("26DEC16GSWIND")).toMatchObject({ status: "live", away: 3, home: 4 });
    expect(scores.get("26DEC16NYRPHI")?.status).toBe("upcoming");
    expect(scores.get("26DEC10MINNE")?.status).toBe("live");
    expect(urls).toContain("https://api.sportradar.com/nba/trial/v8/en/games/2026/12/16/schedule.json?api_key=test-key");
    expect(urls).toContain("https://api.sportradar.com/nhl/trial/v7/en/games/2026/12/16/schedule.json?api_key=test-key");
  });

  it("moves to next NFL week once this one is over", async () => {
    const { get, urls } = fakeSportradar(true);
    const scores = await sportradarScores("test-key", now, get);
    expect(urls).toContain("https://api.sportradar.com/nfl/official/trial/v7/en/games/2026/REG/15/schedule.json?api_key=test-key");
    expect(scores.get("26DEC17SFLAC")?.status).toBe("upcoming");
  });

  it("makes no calls without a key", async () => {
    const { get, urls } = fakeSportradar();
    expect((await sportradarScores(undefined, now, get)).size).toBe(0);
    expect(urls).toEqual([]);
  });

  it("keeps the leagues that answered when one fails", async () => {
    const { get } = fakeSportradar();
    const scores = await sportradarScores("test-key", now, async (url) => {
      if (url.includes("/nhl/")) throw new Error("down");
      return get(url);
    });
    expect(scores.has("26DEC16GSWIND")).toBe(true);
    expect(scores.has("26DEC16NYRPHI")).toBe(false);
  });
});
