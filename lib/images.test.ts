import { describe, expect, it } from "vitest";
import { isEventTicker, outcomeImages, photoMap } from "./images";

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

describe("outcomeImages", () => {
  it("maps each market to its image, skipping Kalshi's generic fallback icons", () => {
    const images = outcomeImages({
      market_details: [
        { market_ticker: "KXNBAGAME-26DEC16GSWIND-IND", image_url: "https://assets.kalshi.com/structured_targets/NBA_IND.webp" },
        { market_ticker: "KXBTCD-26DEC1617-T43499.99", image_url: "https://kalshi-fallback-images.s3.amazonaws.com/structured_icons/price.webp" },
        { market_ticker: "KXNBAGAME-26DEC16GSWIND-GSW" },
      ],
    });
    expect(images).toEqual(new Map([["KALSHI:KXNBAGAME-26DEC16GSWIND-IND", "https://assets.kalshi.com/structured_targets/NBA_IND.webp"]]));
  });
});
