import { describe, expect, it } from "vitest";
import {
  addLeg, cardFromSlip, chanceOf, legFrom, combinedChance, combinedPrice, flipLeg, isFull, loadSlip, MAX_LEGS, payout, priceOf, removeLeg, saveSlip, type Leg,
} from "./slip";

const leg = (marketId: string, yesPrice: number, side: Leg["side"] = "YES", yesChance = yesPrice): Leg => ({
  marketId,
  eventId: `E-${marketId}`,
  question: `Question ${marketId}`,
  outcome: `Outcome ${marketId}`,
  venue: "Kalshi",
  category: "Sports",
  side,
  yesPrice,
  noPrice: Math.round((1 - yesPrice) * 100) / 100,
  yesChance,
});

const memoryStorage = () => {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
};

describe("legs", () => {
  it("cost the side's price and carry the side's chance", () => {
    expect(priceOf(leg("A", 0.6))).toBe(0.6);
    expect(priceOf(leg("A", 0.6, "NO"))).toBe(0.4);
    expect(chanceOf(leg("A", 0.6, "NO", 0.55))).toBeCloseTo(0.45);
  });
});

describe("the slip", () => {
  it("adds legs in order", () => {
    expect(addLeg(addLeg([], leg("A", 0.6)), leg("B", 0.5)).map((l) => l.marketId)).toEqual(["A", "B"]);
  });

  it("keeps one leg per market: picking it again replaces it in place", () => {
    const slip = addLeg(addLeg([leg("A", 0.6)], leg("B", 0.5)), leg("A", 0.6, "NO"));
    expect(slip.map((l) => [l.marketId, l.side])).toEqual([["A", "NO"], ["B", "YES"]]);
  });

  it("holds at most six legs", () => {
    let slip: Leg[] = [];
    for (let i = 0; i < 8; i++) slip = addLeg(slip, leg(`M${i}`, 0.5));
    expect(slip).toHaveLength(MAX_LEGS);
    expect(isFull(slip)).toBe(true);
  });

  it("removes and flips legs", () => {
    const slip = [leg("A", 0.6), leg("B", 0.5)];
    expect(removeLeg(slip, "A").map((l) => l.marketId)).toEqual(["B"]);
    expect(flipLeg(slip, "A")[0].side).toBe("NO");
  });
});

describe("payout", () => {
  it("is the stake over the legs' combined price, FanDuel-style", () => {
    const slip = [leg("A", 0.6), leg("B", 0.5)];
    expect(combinedPrice(slip)).toBeCloseTo(0.3);
    expect(payout(slip, 10)).toEqual({ stake: 10, payout: 33.33, profit: 23.33 });
  });

  it("works for a single leg", () => {
    expect(payout([leg("A", 0.25)], 10)).toEqual({ stake: 10, payout: 40, profit: 30 });
  });

  it("is nothing for an empty slip or a free side", () => {
    expect(payout([], 10)).toEqual({ stake: 10, payout: 0, profit: 0 });
    expect(payout([leg("A", 0)], 10)).toEqual({ stake: 10, payout: 0, profit: 0 });
  });

  it("estimates the chance all legs hit as their chances multiplied", () => {
    expect(combinedChance([leg("A", 0.6, "YES", 0.5), leg("B", 0.5, "NO", 0.2)])).toBeCloseTo(0.4);
  });
});

describe("saving the slip", () => {
  it("keeps it in the browser while you browse", () => {
    const storage = memoryStorage();
    saveSlip([leg("A", 0.6)], storage);
    expect(loadSlip(storage).map((l) => l.marketId)).toEqual(["A"]);
  });

  it("reads as empty when storage is missing or broken", () => {
    expect(loadSlip(undefined)).toEqual([]);
    const broken = memoryStorage();
    broken.setItem("luckbox.slip", "{oops");
    expect(loadSlip(broken)).toEqual([]);
  });
});

describe("cardFromSlip", () => {
  it("turns a one-leg slip into a regular pick card with its payout", () => {
    const card = cardFromSlip([leg("A", 0.25, "YES", 0.3)], "Feels right", 10, 1000);
    expect(card.pick).toMatchObject({ id: "me-1000", marketId: "A", side: "YES", pickedAt: 0.25, reason: "Feels right" });
    expect(card).toMatchObject({ question: "Question A", outcome: "Outcome A", chance: 0.3, payout: { payout: 40 } });
    expect(card.legs).toBeUndefined();
  });

  it("turns a multi-leg slip into one card listing every leg, with the combined chance", () => {
    const slip = [leg("A", 0.6, "YES", 0.5), leg("B", 0.5, "NO", 0.2)];
    const card = cardFromSlip(slip, "", 10, 1000);
    expect(card.legs?.map((l) => l.marketId)).toEqual(["A", "B"]);
    expect(card.question).toBe("2-leg pick");
    expect(card.chance).toBeCloseTo(0.4);
    expect(card.payout).toEqual({ stake: 10, payout: 33.33, profit: 23.33 });
    expect(card.pick.reason).toBe("");
  });
});

describe("legFrom", () => {
  it("takes the market's names, image and prices for the side picked", () => {
    const event = { id: "KALSHI:E", venue: "Kalshi" as const, title: "Who wins?", subtitle: "", category: "Sports", oneWinner: true, image: "img" };
    const outcome = { id: "KALSHI:E-A", name: "Team A", chance: 0.6, yesPrice: 0.61, noPrice: 0.4, previous: 0.5, volume: 0, volume24h: 0, closeTime: "", result: null };
    expect(legFrom(event, outcome, "NO")).toEqual({
      marketId: "KALSHI:E-A", eventId: "KALSHI:E", question: "Who wins?", outcome: "Team A", venue: "Kalshi",
      category: "Sports", image: "img", side: "NO", yesPrice: 0.61, noPrice: 0.4, yesChance: 0.6,
    });
  });

  it("uses the outcome's own image, like a team logo, when it has one", () => {
    const event = { id: "KALSHI:E", venue: "Kalshi" as const, title: "T", subtitle: "", category: "Sports", oneWinner: true, image: "league" };
    const outcome = { id: "KALSHI:E-A", name: "A", chance: 0.5, yesPrice: 0.5, noPrice: 0.5, previous: 0.5, volume: 0, volume24h: 0, closeTime: "", result: null, image: "logo" };
    expect(legFrom(event, outcome, "YES").image).toBe("logo");
  });
});
