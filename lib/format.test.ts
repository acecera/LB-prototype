import { describe, expect, it } from "vitest";
import { cents, chance, closesOn, compact, initials, priceChange, tipOff } from "./format";

describe("chance", () => {
  it("shows whole percents in the middle of the range", () => {
    expect(chance(0.69)).toBe("69%");
    expect(chance(0.157)).toBe("16%");
    expect(chance(0.01)).toBe("1%");
  });
  it("keeps one decimal near the edges", () => {
    expect(chance(0.996)).toBe("99.6%");
    expect(chance(0.004)).toBe("0.4%");
  });
  it("reads the exchanges' price strings", () => {
    expect(chance("0.5500")).toBe("55%");
  });
});

describe("cents", () => {
  it("shows a price in cents, trimming .0", () => {
    expect(cents(0.996)).toBe("99.6¢");
    expect(cents(0.01)).toBe("1¢");
    expect(cents("1.0000")).toBe("100¢");
    expect(cents(0.005)).toBe("0.5¢");
  });
});

describe("compact", () => {
  it("leaves small counts whole", () => {
    expect(compact(183.03)).toBe("183");
  });
  it("shortens thousands and millions", () => {
    expect(compact(2542.57)).toBe("2.5K");
    expect(compact(13890.87)).toBe("13.9K");
    expect(compact(484073.31)).toBe("484K");
    expect(compact(1820674.47)).toBe("1.82M");
  });
});

describe("priceChange", () => {
  it("shows the move in cents since the previous price", () => {
    expect(priceChange(0.996, 0.995)).toBe("+0.1");
    expect(priceChange(0.001, 0.002)).toBe("−0.1");
    expect(priceChange(0.01, 0.01)).toBe("no change");
  });
  it("is empty for a market with no previous price yet", () => {
    expect(priceChange(0.64, 0)).toBe("");
  });
});

describe("closesOn", () => {
  it("shows a close time as a short date, in UTC", () => {
    expect(closesOn("2031-01-01T15:00:00Z")).toBe("Jan 1, 2031");
    expect(closesOn("2027-01-01T21:20:09Z")).toBe("Jan 1, 2027");
  });
});

describe("tipOff", () => {
  it("shows a start time in Central time", () => {
    expect(tipOff("2026-12-16T01:00:00+00:00")).toBe("Dec 15 · 7:00 PM CT");
  });
});

describe("initials", () => {
  it("takes the first letter of the first and last name", () => {
    expect(initials("Victor Wembanyama")).toBe("VW");
    expect(initials("De'Aaron Fox")).toBe("DF");
  });
});
