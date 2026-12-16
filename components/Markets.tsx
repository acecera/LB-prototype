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

const NBA_IMAGE = "https://assets.kalshi.com/series-images-webp/KXNBAGAME.webp";

/** Tonight's game from the saved sample: styled like the live game cards, opening the full game page. */
function GameCard() {
  const [away, home] = gameLines().winner;
  const teams = [
    { team: game.away, line: away },
    { team: game.home, line: home },
  ];
  return (
    <Link href="/explore/game" className={`${styles.card} color-card`}>
      <img src={NBA_IMAGE} alt="" aria-hidden="true" className="wash" />
      <div className={styles.cardHead}>
        <img src={NBA_IMAGE} alt="" className="thumb" />
        <div className={styles.cardTitle}>
          <span className="label">Kalshi · Sports · {tipOff(game.scheduled)}</span>
          <b className={styles.title}>
            {game.away.market} vs {game.home.market}
          </b>
        </div>
      </div>
      {teams.map(({ team, line }, i) => (
        <div key={team.market} className={styles.outcome}>
          <span className={styles.outcomeName}>
            <img src={team.logo} alt="" className={styles.outcomeImage} />
            {team.market}
          </span>
          <b className={i === 0 ? styles.pct : undefined}>{chance(line.chance)}</b>
        </div>
      ))}
      <span className={styles.muted}>Spread, total and 192 player props ›</span>
    </Link>
  );
}

/** An event card washed in its image's color, with the image beside the title. */
function EventCard({ event }: { event: MarketEvent }) {
  const [imageFailed, setImageFailed] = useState(false);
  const image = imageFailed ? undefined : event.image;
  return (
    <Link href={`/explore/${eventSlug(event.id)}`} className={`${styles.card} color-card`}>
      {image && <img src={image} alt="" aria-hidden="true" className="wash" loading="lazy" />}
      <div className={styles.cardHead}>
        {image && <img src={image} alt="" className="thumb" loading="lazy" onError={() => setImageFailed(true)} />}
        <div className={styles.cardTitle}>
          <span className="label">
            {event.venue} · {categoryOf(event.category) ?? event.category}
          </span>
          <b className={styles.title}>{event.title}</b>
        </div>
      </div>
      {event.outcomes.slice(0, 2).map((o, i) => (
        <div key={o.id} className={styles.outcome}>
          <span className={styles.outcomeName}>
            {o.image && <img src={o.image} alt="" className={styles.outcomeImage} loading="lazy" />}
            {o.name}
          </span>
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
