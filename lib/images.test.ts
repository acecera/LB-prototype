import { describe, expect, it } from "vitest";
import { isEventTicker, photoMap } from "./images";

describe("photoMap", () => {
  it("maps each player's Kalshi code to the image Kalshi gives for it", () => {
    const metadata = {
      market_details: [
        { market_ticker: "KXNBAPTS-26DEC15SASCLE-SASVWEMBANYAMA1-25", image_url: "https://img.test/vw.webp" },
        { market_ticker: "KXNBAPTS-26DEC15SASCLE-SASVWEMBANYAMA1-30", image_url: "https://img.test/vw.webp" },
        { market_ticker: "KXNBAPTS-26DEC15SASCLE-CLEDMITCHELL45-20", image_url: "https://img.test/dm.webp" },
      ],
    };
    expect(photoMap(metadata)).toEqual({
      SASVWEMBANYAMA1: "https://img.test/vw.webp",
      CLEDMITCHELL45: "https://img.test/dm.webp",
    });
  });

  it("skips markets without an image and tolerates a missing list", () => {
    expect(photoMap({ market_details: [{ market_ticker: "A-B-C-1", image_url: "" }] })).toEqual({});
    expect(photoMap({})).toEqual({});
  });
});

describe("isEventTicker", () => {
  it("accepts a Kalshi event ticker and nothing else", () => {
    expect(isEventTicker("KXNBAPTS-26DEC15SASCLE")).toBe(true);
    expect(isEventTicker("../../etc")).toBe(false);
    expect(isEventTicker("")).toBe(false);
  });
});
