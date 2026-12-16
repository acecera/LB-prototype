import { describe, expect, it } from "vitest";
import picks from "@/data/picks.json";
import type { Pick } from "./feed";
import { groupBySlug, groupPicks, groups, ME, traderByHandle, tradersFrom } from "./social";

describe("tradersFrom", () => {
  it("lists each trader once, by name", () => {
    const traders = tradersFrom([...(picks as Pick[]), ...(picks as Pick[])]);
    expect(traders.map((t) => t.name)).toEqual(["Ana Costa", "Dana Whitfield", "Jay Okafor", "Marco Ruiz", "Priya Shah", "Sam Lee"]);
  });
});

describe("groups", () => {
  it("finds a group by its slug", () => {
    expect(groupBySlug("sunday-crew")?.name).toBe("Sunday Crew");
    expect(groupBySlug("nope")).toBeUndefined();
  });

  it("shows a group's shared picks in order", () => {
    const crew = groupBySlug("sunday-crew")!;
    expect(groupPicks(crew).map((c) => c.pick.id)).toEqual(["p1", "p3", "p5"]);
  });

  it("gives every group an image of what it's about", () => {
    expect(groups.every((g) => g.image.startsWith("https://assets.kalshi.com/"))).toBe(true);
  });

  it("only names traders we know, or you", () => {
    const handles = groups.flatMap((g) => [...g.members, ...g.leaderboard.map(([handle]) => handle)]);
    expect(handles.every((h) => h === ME.handle || traderByHandle(h))).toBe(true);
  });
});
