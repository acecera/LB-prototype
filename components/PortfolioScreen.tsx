"use client";

import Link from "next/link";
import { useState } from "react";
import { eventSlug } from "@/lib/browse";
import { categoryOf } from "@/lib/categories";
import { cents } from "@/lib/format";
import type { MarketEvent, Outcome } from "@/lib/markets";
import { isGameMarket } from "@/lib/subject";
import { money, signedMoney, summary, type Position, type Valued } from "@/lib/portfolio";
import styles from "./Portfolio.module.css";

export interface Row {
  position: Position;
  event: Omit<MarketEvent, "outcomes">;
  outcome: Outcome;
  valued: Valued;
}

type Filter = Position["status"];
const FILTERS: [Filter, string][] = [
  ["open", "Open"],
  ["closed", "Closed"],
  ["pending", "Pending"],
];

const gainClass = (amount: number) => (amount > 0 ? styles.gain : amount < 0 ? styles.loss : undefined);

function Detail({ row }: { row: Row }) {
  const { position, valued } = row;
  if (position.status === "pending") {
    return (
      <span className={styles.muted}>
        Limit {cents(position.avgPrice)} · {position.contracts} contracts · {money(valued.cost)} held
      </span>
    );
  }
  if (position.status === "closed") {
    return (
      <div className={styles.rowBetween}>
        <span className={styles.muted}>
          {position.contracts} contracts · avg {cents(position.avgPrice)} · closed at {cents(valued.price)}
        </span>
        <b className={gainClass(valued.pnl)}>{signedMoney(valued.pnl)}</b>
      </div>
    );
  }
  return (
    <div className={styles.rowBetween}>
      <span className={styles.muted}>
        {position.contracts} contracts · avg {cents(position.avgPrice)} · now {cents(valued.price)}
      </span>
      <b className={gainClass(valued.pnl)}>
        {signedMoney(valued.pnl)} ({Math.round(valued.pnlPct * 100)}%)
      </b>
    </div>
  );
}

function PositionCard({ row }: { row: Row }) {
  const { position, event, outcome, valued } = row;
  return (
    <Link href={isGameMarket(event.id) ? "/explore/game" : `/explore/${eventSlug(event.id)}`} className={`${styles.card} color-card`}>
      {event.image && <img src={event.image} alt="" aria-hidden="true" className="wash" />}
      <div className={styles.head}>
        {event.image && <img src={event.image} alt="" className="thumb" />}
        <div className={styles.headText}>
          <span className="label">
            {event.venue} · {categoryOf(event.category) ?? event.category}
          </span>
          <span className={styles.question}>{event.title}</span>
        </div>
      </div>
      <div className={styles.rowBetween}>
        <b>
          <span className={position.side === "YES" ? "side side-yes" : "side side-no"}>{position.side}</span> {outcome.name}
        </b>
        <b className={styles.value}>{money(valued.value)}</b>
      </div>
      <Detail row={row} />
    </Link>
  );
}

export function PortfolioScreen({ account, rows }: { account: { cash: number; credit: number }; rows: Row[] }) {
  const [filter, setFilter] = useState<Filter>("open");
  const totals = summary(account, rows.map((r) => r.valued));
  const shown = rows.filter((r) => r.position.status === filter);

  return (
    <div className={`scroll ${styles.page}`}>
      <h1 className={styles.h1}>Portfolio</h1>
      <span className={styles.muted}>Sample account · connects through Apex later</span>

      <section className={styles.balance}>
        <span className="label">Buying power</span>
        <b className={styles.big}>{money(totals.buyingPower)}</b>
        <div className={styles.parts}>
          <span className={styles.part}>
            <span className={styles.small}>Positions</span>
            <b>{money(totals.positions)}</b>
          </span>
          <span className={styles.part}>
            <span className={styles.small}>Cash</span>
            <b>{money(totals.cash)}</b>
          </span>
          <span className={styles.part}>
            <span className={styles.small}>Credit</span>
            <b>{money(totals.credit)}</b>
          </span>
        </div>
        <div className={styles.rowBetween}>
          <span className={styles.muted}>
            Total value <b className={styles.white}>{money(totals.totalValue)}</b>
          </span>
          <span className={styles.muted}>
            Today <b className={gainClass(totals.today)}>{signedMoney(totals.today)}</b>
          </span>
        </div>
        <div className={styles.twoUp}>
          <button className={styles.primary} disabled>Deposit</button>
          <button className={styles.secondary} disabled>Withdraw</button>
        </div>
        <span className={styles.small}>Deposits and withdrawals come with Apex.</span>
      </section>

      <span className="label">Positions</span>
      <div className={styles.chips}>
        {FILTERS.map(([value, label]) => (
          <button key={value} className={filter === value ? styles.chipOn : styles.chip} onClick={() => setFilter(value)}>
            {label} ({rows.filter((r) => r.position.status === value).length})
          </button>
        ))}
      </div>
      {shown.map((row) => (
        <PositionCard key={row.position.id} row={row} />
      ))}
      {shown.length === 0 && <p className={styles.muted}>No {filter} positions.</p>}
    </div>
  );
}
