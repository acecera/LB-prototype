import Link from "next/link";
import { cents, chance, closesOn } from "@/lib/format";
import type { MarketEvent } from "@/lib/markets";
import { Trend } from "./Trend";
import styles from "./Details.module.css";

export function EventDetail({ event }: { event: MarketEvent }) {
  return (
    <div className={`scroll ${styles.scroll}`}>
      <Link href="/explore" className={styles.back}>← Explore</Link>
      <span className="label">{event.venue} · {event.category}</span>
      <h1 className={styles.h2}>{event.title}</h1>
      {event.image && <img src={event.image} alt="" style={{ width: 96, height: 96, objectFit: "contain" }} />}
      <div className={styles.rowBetween}>
        <span className="label">Outcomes · by chance</span>
        <span className={styles.muted}>{event.oneWinner ? "Only one can win" : `Closes ${closesOn(event.outcomes[0].closeTime)}`}</span>
      </div>
      {event.outcomes.map((o, i) => (
        <section key={o.id} className={styles.panel} style={i === 0 ? { outline: "1px solid var(--accent)" } : undefined}>
          <div className={styles.rowBetween}>
            <b style={{ fontSize: 16, display: "inline-flex", alignItems: "center", gap: 10 }}>
              {o.image && <img src={o.image} alt="" style={{ width: 32, height: 32, borderRadius: 16, objectFit: "cover" }} />}
              {o.name}
            </b>
            <b className={styles.big}>
              {chance(o.chance)} <Trend last={o.chance} previous={o.previous} />
            </b>
          </div>
          <div className={styles.twoUp}>
            <Link href={`/pick?market=${encodeURIComponent(o.id)}&side=YES`} className={styles.yesBtn}>Yes {cents(o.yesPrice)}</Link>
            <Link href={`/pick?market=${encodeURIComponent(o.id)}&side=NO`} className={styles.noBtn}>No {cents(o.noPrice)}</Link>
          </div>
        </section>
      ))}
    </div>
  );
}
