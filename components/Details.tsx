"use client";

import { useState } from "react";
import { events } from "@/lib/catalog";
import type { FeedCard } from "@/lib/feed";
import { cents, chance } from "@/lib/format";
import { money, signedMoney } from "@/lib/portfolio";
import { priceOf, type Leg } from "@/lib/slip";
import type { PlayerProps } from "@/lib/game";
import type { Subject } from "@/lib/subject";
import { GameMarkets, GameMatchup } from "./GameDetails";
import { PlayerSheet } from "./PlayerSheet";
import { Trend } from "./Trend";
import styles from "./Details.module.css";

function EventOutcomes({ eventId }: { eventId: string }) {
  const event = events.find((e) => e.id === eventId);
  if (!event) return null;
  const outcomes = [...event.outcomes].sort((a, b) => b.chance - a.chance);
  return (
    <section className={styles.panel}>
      <span className="label">{event.oneWinner ? "Outcomes · only one can win" : "Outcomes"}</span>
      {outcomes.map((o) => (
        <a key={o.id} href={`/pick?market=${encodeURIComponent(o.id)}&side=YES`} className={styles.outcomeRow}>
          <span>{o.name}</span>
          <b>
            {chance(o.chance)} <Trend last={o.chance} previous={o.previous} />
          </b>
        </a>
      ))}
    </section>
  );
}

function Legs({ legs }: { legs: Leg[] }) {
  return (
    <section className={styles.panel}>
      <span className="label">{legs.length} legs · all must hit</span>
      {legs.map((leg) => (
        <div key={leg.marketId} className={styles.outcomeRow}>
          <span>
            <span className={`side ${leg.side === "YES" ? "side-yes" : "side-no"}`}>{leg.side}</span> {leg.outcome}
            <br />
            <span className={styles.muted}>{leg.question}</span>
          </span>
          <b>{cents(priceOf(leg))}</b>
        </div>
      ))}
    </section>
  );
}

export function Details({ card, subject, onClose }: { card: FeedCard; subject: Subject; onClose: () => void }) {
  const [player, setPlayer] = useState<PlayerProps | null>(null);
  const { pick } = card;
  const yes = pick.side === "YES";
  const isGame = subject.kind !== "market";

  return (
    <div className={styles.details} role="dialog" aria-label="Pick details">
      <div className={`scroll ${styles.scroll}`}>
        <button className={styles.back} onClick={onClose}>← Back to feed</button>
        <span className="label">{card.venue} · {card.category}</span>
        {isGame ? <GameMatchup /> : <h2 className={styles.h2}>{card.question}</h2>}

        <section className={styles.pickBox}>
          <div className={styles.pickWho}>
            <img src="/avatar.jpg" alt="" className={styles.avatar} />
            <span><b>{pick.trader.name}</b> picked</span>
          </div>
          <div className={styles.rowBetween}>
            <span className={styles.pickWhat}>
              <span className={`side ${yes ? "side-yes" : "side-no"}`}>{pick.side}</span> {card.outcome}
            </span>
            <b className={styles.big}>
              {chance(card.chance)} <Trend last={card.last} previous={card.previous} flip={!yes} size={18} />
            </b>
          </div>
        </section>

        {card.payout && (
          <section className={styles.panel}>
            <div className={styles.rowBetween}>
              <span className="label">{money(card.payout.stake)} play pays</span>
              <b className={styles.big}>{money(card.payout.payout)}</b>
            </div>
            <span className={styles.muted}>{signedMoney(card.payout.profit)} if it hits · estimate from prices when posted</span>
          </section>
        )}

        {card.legs ? (
          <Legs legs={card.legs} />
        ) : isGame ? (
          <GameMarkets onPlayer={setPlayer} />
        ) : (
          <EventOutcomes eventId={card.eventId} />
        )}

        {pick.reason && (
          <section className={styles.panel}>
            <span className="label">Why {pick.trader.name.split(" ")[0]} picked it</span>
            <p className={styles.why}>{pick.reason}</p>
          </section>
        )}
      </div>
      {player && <PlayerSheet player={player} onClose={() => setPlayer(null)} />}
    </div>
  );
}
