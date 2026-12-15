import { describe, expect, it } from "vitest";
import { direction, game, gameLines, parseProp, playerProps, seasonAverage } from "./game";

describe("parseProp", () => {
  it("splits a Kalshi prop into player and line", () => {
    expect(parseProp("Victor Wembanyama: 30+")).toEqual({ player: "Victor Wembanyama", line: 30 });
  });
  it("is null for a title that is not a player prop", () => {
    expect(parseProp("Over 223.5 points")).toBeNull();
  });
});

describe("game", () => {
  it("carries both teams with their records", () => {
    expect(game.away.alias).toBe("SAS");
    expect(game.away.record).toBe("21-5");
    expect(game.home.record).toBe("10-15");
  });
});

describe("playerProps", () => {
  const props = playerProps();

  it("groups every prop under its player and stat, lowest line first", () => {
    const wemby = props.find((p) => p.name === "Victor Wembanyama");
    expect(wemby?.team).toBe("SAS");
    expect(wemby?.code).toBe("SASVWEMBANYAMA1");
    expect(wemby?.stats.points.map((prop) => prop.line)).toEqual([25, 30, 35, 40]);
    expect(wemby?.stats.points[1]).toMatchObject({
      id: "KALSHI:KXNBAPTS-26DEC15SASCLE-SASVWEMBANYAMA1-30",
      chance: 0.64,
    });
  });

  it("covers all four prop types", () => {
    const stats = new Set(props.flatMap((p) => Object.entries(p.stats).filter(([, list]) => list.length).map(([k]) => k)));
    expect([...stats].sort()).toEqual(["assists", "points", "rebounds", "threes"]);
  });
});

describe("seasonAverage", () => {
  it("reads a player's season average for a stat", () => {
    expect(seasonAverage("Victor Wembanyama", "points")).toBe(32.2);
    expect(seasonAverage("Donovan Mitchell", "threes")).toBe(2.58);
  });
  it("is null for a player we have no stats for", () => {
    expect(seasonAverage("Nobody", "points")).toBeNull();
  });
});

describe("direction", () => {
  it("says which way the price moved", () => {
    expect(direction(0.996, 0.995)).toBe("up");
    expect(direction(0.001, 0.002)).toBe("down");
    expect(direction(0.01, 0.01)).toBe("flat");
  });
  it("is null when there is no previous price", () => {
    expect(direction(0.64, 0)).toBeNull();
  });
});

describe("gameLines", () => {
  const lines = gameLines();

  it("has both teams to win, with their chances", () => {
    expect(lines.winner.map((o) => [o.label, o.chance])).toEqual([
      ["San Antonio", 0.69],
      ["Cleveland", 0.33],
    ]);
  });

  it("lists San Antonio's spread lines from smallest to biggest margin", () => {
    expect(lines.spread.slice(0, 3).map((o) => o.label)).toEqual(["2+", "3+", "4+"]);
    expect(lines.spread.find((o) => o.label === "6+")?.chance).toBe(0.52);
  });

  it("lists the total-points lines from lowest to highest", () => {
    expect(lines.total[0].label).toBe("199.5");
    expect(lines.total.find((o) => o.label === "223.5")?.chance).toBe(0.48);
  });
});
