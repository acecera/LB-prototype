import { describe, expect, it } from "vitest";
import { toCard, type Pick } from "./feed";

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
