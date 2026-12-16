import { describe, expect, it } from "vitest";
import { toCard, type Pick } from "./feed";
import { subjectOf } from "./subject";

const base: Omit<Pick, "marketId"> = {
  id: "p",
  side: "YES",
  pickedAt: 0.5,
  reason: "r",
  trader: { name: "T", handle: "t", city: "C" },
  likes: 0,
};
const subject = (marketId: string) => subjectOf(toCard({ ...base, marketId })!);

describe("subjectOf", () => {
  it("shows the player for a player prop", () => {
    expect(subject("KALSHI:KXNBAPTS-26DEC15SASCLE-SASVWEMBANYAMA1-30")).toMatchObject({
      kind: "player",
      name: "Victor Wembanyama",
      code: "SASVWEMBANYAMA1",
      team: "SAS",
    });
  });

  it("shows the matchup for a game line", () => {
    expect(subject("KALSHI:KXNBASPREAD-26DEC15SASCLE-SAS6")).toEqual({ kind: "game" });
  });

  it("shows the market's own image when it has one", () => {
    expect(subject("POLYMARKET_US:tec-mls-winner-2026-11-07-vwh")).toMatchObject({ kind: "market" });
    expect(subject("POLYMARKET_US:tec-mls-winner-2026-11-07-vwh")).toHaveProperty("image");
  });

  it("falls back to the market, with its series image", () => {
    expect(subject("KALSHI:KXNEXTSPEAKER-31-HJEF")).toEqual({
      kind: "market",
      image: "https://assets.kalshi.com/series-images-webp/KXNEXTSPEAKER.webp",
    });
  });
});
