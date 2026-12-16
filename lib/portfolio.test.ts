import { describe, expect, it } from "vitest";
import { money, signedMoney, summary, valued, type Position } from "./portfolio";

const outcome = { chance: 0.6, previous: 0.5 };
const position = (over: Partial<Position>): Position => ({
  id: "x", marketId: "KALSHI:X", side: "YES", contracts: 100, avgPrice: 0.4, status: "open", ...over,
});

describe("valued", () => {
  it("values an open YES position at the market's price now", () => {
    expect(valued(position({}), outcome)).toMatchObject({ price: 0.6, value: 60, cost: 40, pnl: 20, pnlPct: 0.5, today: 10 });
  });

  it("values NO at one minus the YES price", () => {
    const no = valued(position({ side: "NO", avgPrice: 0.5 }), outcome);
    expect(no.price).toBeCloseTo(0.4);
    expect(no.pnl).toBeCloseTo(-10);
    expect(no.today).toBeCloseTo(-10);
  });

  it("values a closed position at its exit price, with nothing for today", () => {
    expect(valued(position({ status: "closed", exitPrice: 1, avgPrice: 0.55, contracts: 40 }), outcome)).toMatchObject({
      price: 1, value: 40, pnl: 18, today: 0,
    });
  });

  it("holds a pending order's cost, with no gain or loss yet", () => {
    expect(valued(position({ status: "pending", avgPrice: 0.1 }), outcome)).toMatchObject({ value: 10, cost: 10, pnl: 0, today: 0 });
  });
});

describe("summary", () => {
  it("adds up positions, cash and credit, holding back what pending orders need", () => {
    const open = valued(position({}), outcome);
    const closed = valued(position({ status: "closed", exitPrice: 1 }), outcome);
    const pending = valued(position({ status: "pending", avgPrice: 0.1 }), outcome);
    expect(summary({ cash: 2410, credit: 50 }, [open, closed, pending])).toEqual({
      positions: 60,
      cash: 2410,
      credit: 50,
      held: 10,
      buyingPower: 2450,
      totalValue: 2520,
      today: 10,
    });
  });
});

describe("money", () => {
  it("shows dollars and cents, signed for gains and losses", () => {
    expect(money(2450)).toBe("$2,450.00");
    expect(signedMoney(12.3)).toBe("+$12.30");
    expect(signedMoney(-4)).toBe("−$4.00");
    expect(signedMoney(0)).toBe("$0.00");
  });
});
