import type { Side } from "./feed";

export interface Position {
  id: string;
  marketId: string;
  side: Side;
  contracts: number;
  /** What each contract cost (0–1); for a pending order, its limit price. */
  avgPrice: number;
  status: "open" | "closed" | "pending";
  /** What each contract sold or settled for. */
  exitPrice?: number;
}

export interface Valued {
  price: number;
  value: number;
  cost: number;
  pnl: number;
  pnlPct: number;
  today: number;
  status: Position["status"];
}

/** The YES chance now and before, from the market. */
type Prices = { chance: number; previous: number };

/** Money to the cent, so sums don't carry floating-point leftovers. */
const cents = (amount: number) => Math.round(amount * 100) / 100;

const sidePrice = (yes: number, side: Side) => (side === "YES" ? yes : 1 - yes);

export function valued(position: Position, prices: Prices): Valued {
  const { contracts, avgPrice, status, side } = position;
  const cost = cents(contracts * avgPrice);
  if (status === "pending") return { price: avgPrice, value: cost, cost, pnl: 0, pnlPct: 0, today: 0, status };
  const price = status === "closed" ? position.exitPrice ?? 0 : sidePrice(prices.chance, side);
  const value = cents(contracts * price);
  const today = status === "open" ? cents(contracts * (price - sidePrice(prices.previous, side))) : 0;
  const pnl = cents(value - cost);
  return { price, value, cost, pnl, pnlPct: cost ? pnl / cost : 0, today, status };
}

const sum = (list: Valued[], status: Valued["status"], key: "value" | "cost" | "today") =>
  cents(list.filter((p) => p.status === status).reduce((total, p) => total + p[key], 0));

/** Buying power is cash and credit less what pending orders hold; total value adds open positions. */
export function summary(account: { cash: number; credit: number }, positions: Valued[]) {
  const { cash, credit } = account;
  const open = sum(positions, "open", "value");
  const held = sum(positions, "pending", "cost");
  return {
    positions: open,
    cash,
    credit,
    held,
    buyingPower: cents(cash + credit - held),
    totalValue: cents(cash + credit + open),
    today: sum(positions, "open", "today"),
  };
}

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export const money = (amount: number) => dollars.format(amount);

export function signedMoney(amount: number) {
  const rounded = Math.round(amount * 100) / 100;
  if (rounded === 0) return money(0);
  return `${rounded > 0 ? "+" : "−"}${money(Math.abs(rounded))}`;
}
