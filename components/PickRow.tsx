import type { FeedCard } from "@/lib/feed";
import { chance } from "@/lib/format";
import styles from "./Social.module.css";

/** A pick as a compact card: who, the market, their side and its chance now. */
export function PickRow({ card, by }: { card: FeedCard; by?: string }) {
  return (
    <div className={styles.card}>
      <div className={styles.rowBetween}>
        <span className={styles.muted}>{by ? <b>{by}</b> : `${card.venue} · ${card.category}`}</span>
        {by && <span className="label">{card.venue}</span>}
      </div>
      <span className={styles.muted}>{card.question}</span>
      <div className={styles.rowBetween}>
        <b>
          <span className={card.pick.side === "YES" ? "side side-yes" : "side side-no"}>{card.pick.side}</span> {card.outcome}
        </b>
        <span className={styles.pct}>{chance(card.chance)}</span>
      </div>
    </div>
  );
}
