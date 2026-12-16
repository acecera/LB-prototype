import { describe, expect, it } from "vitest";
import { CATEGORIES, categoryOf, explore, SOURCES } from "./categories";
import type { MarketEvent } from "./markets";

const event = (title: string, category: string, volume24h: number, outcome = "Yes"): MarketEvent => ({
  id: `KALSHI:${title}`,
  venue: "Kalshi",
  title,
  subtitle: "",
  category,
  oneWinner: true,
  outcomes: [
    { id: `KALSHI:${title}-A`, name: outcome, chance: 0.5, yesPrice: 0.5, noPrice: 0.5, previous: 0.5, volume: 0, volume24h, closeTime: "", result: null },
  ],
});

const list = [
  event("Fed rate cut", "Economics", 50),
  event("NBA champion", "Sports", 900, "Spurs"),
  event("MLS champion", "sports", 10),
  event("Bitcoin above 100k", "Crypto", 400),
  event("Hurricane season", "Climate and Weather", 5),
  event("Unknown thing", "Transportation", 2000),
];

describe("categories", () => {
  it("follows Kalshi's list", () => {
    expect(CATEGORIES).toEqual([
      "For you", "Sports", "Politics", "Elections", "Crypto", "Culture", "Mentions",
      "Economics", "Commodities", "Financials", "Weather", "Tech & Science",
    ]);
  });

  it("maps each source's names onto the list, ignoring case", () => {
    expect(categoryOf("Sports")).toBe("Sports");
    expect(categoryOf("sports")).toBe("Sports");
    expect(categoryOf("Science and Technology")).toBe("Tech & Science");
    expect(categoryOf("Climate and Weather")).toBe("Weather");
    expect(categoryOf("Entertainment")).toBe("Culture");
    expect(categoryOf("Companies")).toBe("Financials");
    expect(categoryOf("Transportation")).toBeNull();
  });

  it("puts every Kalshi category behind a tab", () => {
    const kalshi = [
      "Business", "Climate and Weather", "Commodities", "Companies", "Crypto", "Economics", "Elections",
      "Entertainment", "Financials", "Health", "Mentions", "Politics", "Science and Technology", "Social", "Sports",
    ];
    expect(Object.values(SOURCES).flat().sort()).toEqual(kalshi);
    expect(kalshi.every((name) => categoryOf(name) !== null)).toBe(true);
  });
});

describe("explore", () => {
  const titles = (events: MarketEvent[]) => events.map((e) => e.title);

  it("shows a category's events, most traded in the last 24h first", () => {
    expect(titles(explore(list, "", "Sports"))).toEqual(["NBA champion", "MLS champion"]);
  });

  it("puts the most traded events from any category in For you", () => {
    expect(titles(explore(list, "", "For you")).slice(0, 3)).toEqual(["Unknown thing", "NBA champion", "Bitcoin above 100k"]);
  });

  it("searches titles and outcomes in the chosen category", () => {
    expect(titles(explore(list, "spurs", "Sports"))).toEqual(["NBA champion"]);
    expect(titles(explore(list, "bitcoin", "Sports"))).toEqual([]);
  });

  it("ranks by an event's own 24h volume when it has one", () => {
    const ranked = explore([{ ...event("A", "Sports", 1), volume24h: 500 }, event("B", "Sports", 100)], "", "Sports");
    expect(titles(ranked)).toEqual(["A", "B"]);
  });

  it("searches everything from For you", () => {
    expect(titles(explore(list, "CHAMPION", "For you"))).toEqual(["NBA champion", "MLS champion"]);
  });
});
