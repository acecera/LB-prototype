"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { cardFrom, type Side } from "@/lib/feed";
import { cents, chance, closesOn } from "@/lib/format";
import type { MarketEvent, Outcome } from "@/lib/markets";
import { canPost, MAX_REASON, newPick, saveMyPick } from "@/lib/my-picks";
import styles from "./PickForm.module.css";

interface Props {
  event: Omit<MarketEvent, "outcomes">;
  outcome: Outcome;
  side: Side;
}

export function PickForm({ event, outcome, side: initialSide }: Props) {
  const router = useRouter();
  const [side, setSide] = useState<Side>(initialSide);
  const [reason, setReason] = useState("");
  const [notify, setNotify] = useState(true);
  const price = side === "YES" ? outcome.yesPrice : outcome.noPrice;

  const post = () => {
    const pick = newPick({ marketId: outcome.id, side, reason, price, now: Date.now() });
    saveMyPick(cardFrom(pick, event, outcome));
    router.push("/");
  };

  return (
    <div className={`scroll ${styles.page}`}>
      <div className={styles.top}>
        <button aria-label="Close" className={styles.close} onClick={() => router.back()}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <h1 className={styles.h1}>New pick</h1>
        <span className={styles.spacer} />
      </div>

      <div className={styles.market}>
        {event.image ? <img src={event.image} alt="" className={styles.image} /> : <span className={styles.image}>{event.venue[0]}</span>}
        <div className={styles.marketText}>
          <span className="label">
            {event.venue} · {event.category} · closes {closesOn(outcome.closeTime)}
          </span>
          <span className={styles.question}>{event.title}</span>
          <b className={styles.outcome}>{outcome.name}</b>
        </div>
      </div>

      <div className={styles.section}>
        <span className="label">Your side</span>
        <div role="radiogroup" aria-label="Side" className={styles.sides}>
          {(["YES", "NO"] as const).map((s) => (
            <button
              key={s}
              role="radio"
              aria-checked={side === s}
              className={side === s ? (s === "YES" ? styles.yesOn : styles.noOn) : styles.sideOff}
              onClick={() => setSide(s)}
            >
              <b className={s === "YES" ? styles.yesText : styles.noText}>{s}</b>
              <span className={styles.sidePrice}>
                {cents(s === "YES" ? outcome.yesPrice : outcome.noPrice)} · {chance(s === "YES" ? outcome.chance : 1 - outcome.chance)} chance
              </span>
            </button>
          ))}
        </div>
      </div>

      <label className={styles.section}>
        <span className="label">Why? (shown on your card)</span>
        <textarea
          rows={5}
          maxLength={MAX_REASON}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="What makes you sure?"
          className={styles.reason}
        />
        <span className={styles.count}>{reason.length} / {MAX_REASON}</span>
      </label>

      <div className={styles.options}>
        <div className={styles.option}>
          <span>Share to a group</span>
          <span className={styles.muted}>None</span>
        </div>
        <div className={styles.divider} />
        <label className={styles.option}>
          <span>Notify my followers</span>
          <input type="checkbox" role="switch" checked={notify} onChange={(e) => setNotify(e.target.checked)} className={styles.switch} />
        </label>
      </div>

      <p className={styles.note}>Picks are shared opinions. No money is placed through Luck Box.</p>
      <button className={styles.post} disabled={!canPost(reason)} onClick={post}>
        Post pick
      </button>
    </div>
  );
}
