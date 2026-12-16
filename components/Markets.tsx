"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { eventSlug } from "@/lib/browse";
import { CATEGORIES, categoryOf, explore, type Category } from "@/lib/categories";
import { chance, tipOff } from "@/lib/format";
import { game, gameLines } from "@/lib/game";
import type { MarketEvent } from "@/lib/markets";
import { Trend } from "./Trend";
import styles from "./Markets.module.css";

function GameCard() {
  const [away, home] = gameLines().winner;
  return (
    <Link href="/explore/game" className={styles.card}>
      <span className="label">Kalshi · NBA · {tipOff(game.scheduled)}</span>
      <div className={styles.gameRow}>
        <img src={game.away.logo} alt="" className={styles.logo} />
        <span className={styles.team}>
          <b>{game.away.market}</b> {game.away.record}
        </span>
        <b className={styles.pct}>{chance(away.chance)}</b>
      </div>
      <div className={styles.gameRow}>
        <img src={game.home.logo} alt="" className={styles.logo} />
        <span className={styles.team}>
          <b>{game.home.market}</b> {game.home.record}
        </span>
        <b>{chance(home.chance)}</b>
      </div>
      <span className={styles.muted}>Spread, total and 192 player props ›</span>
    </Link>
  );
}

function EventCard({ event }: { event: MarketEvent }) {
  return (
    <Link href={`/explore/${eventSlug(event.id)}`} className={styles.card}>
      <span className="label">
        {event.venue} · {categoryOf(event.category) ?? event.category} · {event.outcomes.length} {event.outcomes.length === 1 ? "outcome" : "outcomes"}
      </span>
      <b className={styles.title}>{event.title}</b>
      {event.outcomes.slice(0, 2).map((o, i) => (
        <div key={o.id} className={styles.outcome}>
          <span>{o.name}</span>
          <b className={i === 0 ? styles.pct : undefined}>
            {chance(o.chance)} <Trend last={o.chance} previous={o.previous} size={10} />
          </b>
        </div>
      ))}
    </Link>
  );
}

export function Markets({ events, live }: { events: MarketEvent[]; live: boolean }) {
  const query = useSearchParams().get("q") ?? "";
  const [category, setCategory] = useState<Category>("For you");
  const shown = explore(events, query, category);
  const showGame =
    (category === "For you" || category === "Sports") &&
    (!query || "nba spurs cavaliers san antonio cleveland".includes(query.toLowerCase()));

  return (
    <div className={`scroll ${styles.page}`}>
      <h1 className={styles.h1}>Explore</h1>
      <span className={styles.muted}>{live ? "Live from Kalshi · updates every 5 min" : "Saved sample · Kalshi couldn't be reached"}</span>
      <div className={styles.chips}>
        {CATEGORIES.map((c) => (
          <button key={c} className={c === category ? styles.chipOn : styles.chip} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>
      {showGame && <GameCard />}
      {shown.map((e) => (
        <EventCard key={e.id} event={e} />
      ))}
      {!showGame && shown.length === 0 && (
        <p className={styles.muted}>{query ? "No markets match." : `No ${category} markets right now.`}</p>
      )}
    </div>
  );
}
