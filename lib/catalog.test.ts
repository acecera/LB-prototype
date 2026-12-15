import { describe, expect, it } from "vitest";
import { catalog } from "./catalog";

describe("catalog", () => {
  it("finds a Kalshi outcome with its event", () => {
    const entry = catalog.get("KALSHI:KXNEXTSPEAKER-31-HJEF");
    expect(entry?.event.title).toBe("Who will be the next Speaker of the House?");
    expect(entry?.event.venue).toBe("Kalshi");
    expect(entry?.outcome.name).toBe("Hakeem Jeffries");
  });

  it("includes tonight's game lines and player props", () => {
    expect(catalog.get("KALSHI:KXNBASPREAD-26DEC15SASCLE-SAS6")?.outcome.chance).toBe(0.52);
    expect(catalog.get("KALSHI:KXNBAPTS-26DEC15SASCLE-SASVWEMBANYAMA1-30")?.outcome.name).toBe(
      "Victor Wembanyama: 30+",
    );
  });

  it("finds a Polymarket US market, with YES read from marketSides", () => {
    const entry = catalog.get("POLYMARKET_US:tec-mls-winner-2026-11-07-vwh");
    expect(entry?.event.venue).toBe("Polymarket US");
    expect(entry?.event.title).toBe("Major League Soccer Champion");
    expect(entry?.outcome.chance).toBe(0.739);
    expect(entry?.outcome.noPrice).toBe(0.264);
  });

  it("prices NO as 1 − YES when Polymarket US gives no NO price", () => {
    expect(catalog.get("POLYMARKET_US:aachc-ufc-lightw-2026-12-31-champ-maxhol")?.outcome.noPrice).toBe(0.99);
  });
});
