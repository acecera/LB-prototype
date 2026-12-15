import type { FeedCard } from "@/lib/feed";
import { chance } from "@/lib/format";
import styles from "./Details.module.css";

export function TraderProfile({ card, picks, onClose }: { card: FeedCard; picks: FeedCard[]; onClose: () => void }) {
  const { trader } = card.pick;
  const theirs = picks.filter((c) => c.pick.trader.handle === trader.handle);
  return (
    <div className={styles.details} role="dialog" aria-label={`${trader.name}'s profile`}>
      <div className={`scroll ${styles.scroll}`}>
        <button className={styles.back} onClick={onClose}>← Back to feed</button>
        <div className={styles.playerHead}>
          <img src="/avatar.jpg" alt="" style={{ width: 80, height: 80, borderRadius: 40, objectFit: "cover" }} />
          <div>
            <h2 className={styles.h2}>{trader.name}</h2>
            <span className={styles.muted}>@{trader.handle} · {trader.city}</span>
          </div>
        </div>
        <button
          style={{ height: 44, borderRadius: 22, background: "var(--follow)", color: "#000", fontWeight: 800 }}
        >
          Follow
        </button>
        <span className="label">Picks</span>
        {theirs.map((c) => (
          <section key={c.pick.id} className={styles.panel}>
            <span className={styles.muted}>{c.venue} · {c.category}</span>
            <span>{c.question}</span>
            <div className={styles.rowBetween}>
              <b>
                <span className={c.pick.side === "YES" ? "side side-yes" : "side side-no"}>{c.pick.side}</span> {c.outcome}
              </b>
              <b className={styles.big}>{chance(c.chance)}</b>
            </div>
          </section>
        ))}
        <span className={styles.muted}>Sample trader · record and history come with real accounts.</span>
      </div>
    </div>
  );
}
