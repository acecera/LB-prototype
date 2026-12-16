import { describe, expect, it } from "vitest";
import { toCard, type Pick } from "./feed";
import { cardFrom } from "./feed";
import { catalog } from "./catalog";

const pick: Pick = {
  id: "p1",
  marketId: "KALSHI:KXNEXTSPEAKER-31-HJEF",
  side: "YES",
  pickedAt: 0.99,
  reason: "Sample reason",
  trader: { name: "Sample Trader", handle: "sample", city: "Chicago" },
  likes: 3,
};

describe("toCard", () => {
  it("shows the chance of the side picked", () => {
    expect(toCard(pick)?.chance).toBe(0.996);
    expect(toCard({ ...pick, side: "NO" })?.chance).toBeCloseTo(0.004);
  });

  it("carries the market's question and outcome", () => {
    const card = toCard(pick);
    expect(card?.question).toBe("Who will be the next Speaker of the House?");
    expect(card?.outcome).toBe("Hakeem Jeffries");
    expect(card?.venue).toBe("Kalshi");
  });

  it("is null when the market is not in the catalog", () => {
    expect(toCard({ ...pick, marketId: "KALSHI:NOPE" })).toBeNull();
  });
});

describe("cardFrom", () => {
  it("shows the chance of the side picked", () => {
    const { event, outcome } = catalog.get("KALSHI:KXNEXTSPEAKER-31-HJEF")!;
    const pick = { id: "x", marketId: outcome.id, side: "NO" as const, pickedAt: 0.01, reason: "r", trader: { name: "You", handle: "you", city: "" }, likes: 0 };
    const card = cardFrom(pick, event, outcome);
    expect(card.question).toBe(event.title);
    expect(card.outcome).toBe(outcome.name);
    expect(card.chance).toBeCloseTo(1 - outcome.chance);
  });
});
