"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { eventSlug } from "@/lib/browse";
import { chance, tipOff } from "@/lib/format";
import { GAME_SERIES, sides, startOf, type Groups, type LiveGame } from "@/lib/live";
import { Trend } from "./Trend";
import styles from "./Markets.module.css";

const REFRESH_MS = 30_000;

const leagueImage = (game: LiveGame) => `https://assets.kalshi.com/series-images-webp/${GAME_SERIES[game.league]}.webp`;

function when(game: LiveGame) {
  const { score } = game;
  if (score?.status === "live") return <span className={styles.live}>LIVE</span>;
  if (score?.status === "final") return "Final";
  const start = startOf(game);
  return start ? tipOff(start) : `${game.key.slice(2, 5)} ${game.key.slice(5, 7)}`;
}

function GameCard({ game }: { game: LiveGame }) {
  const teams = sides(game.event);
  const points = [game.score?.away, game.score?.home];
  const leader = teams[0].chance >= teams[1].chance ? 0 : 1;
  return (
    <Link href={`/explore/${eventSlug(game.event.id)}`} className={`${styles.card} color-card`}>
      <img src={leagueImage(game)} alt="" aria-hidden="true" className="wash" />
      <div className={styles.cardHead}>
        <img src={leagueImage(game)} alt="" className="thumb" />
        <div className={styles.cardTitle}>
          <span className="label">
            {game.league} · {when(game)}
          </span>
          <b className={styles.title}>{game.event.title}</b>
        </div>
      </div>
      {teams.map((team, i) => (
        <div key={team.id} className={styles.outcome}>
          <span className={styles.outcomeName}>
            {team.image && <img src={team.image} alt="" className={styles.outcomeImage} />}
            {team.name}
          </span>
          <b>
            {points[i] !== undefined && <span className={styles.points}>{points[i]}</span>}
            <span className={i === leader ? styles.pct : undefined}>{chance(team.chance)}</span>
            <Trend last={team.chance} previous={team.previous} size={10} />
          </b>
        </div>
      ))}
    </Link>
  );
}

function Section({ title, games }: { title: string; games: LiveGame[] }) {
  if (games.length === 0) return null;
  return (
    <>
      <span className="label">{title}</span>
      {games.map((game) => (
        <GameCard key={game.event.id} game={game} />
      ))}
    </>
  );
}

export function LiveScreen({ groups, hasScores }: { groups: Groups; hasScores: boolean }) {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => router.refresh(), REFRESH_MS);
    return () => clearInterval(timer);
  }, [router]);

  const none = Object.values(groups).every((list) => list.length === 0);
  return (
    <div className={`scroll ${styles.page}`}>
      <h1 className={styles.h1}>Live</h1>
      <span className={styles.muted}>
        NFL, NBA and NHL · odds from Kalshi{hasScores ? ", scores from Sportradar" : ""} · updates every 30 sec
      </span>
      <Section title="Live now" games={groups.live} />
      <Section title="Later today" games={groups.today} />
      <Section title="Final" games={groups.final} />
      <Section title="Upcoming" games={groups.upcoming} />
      {none && <p className={styles.muted}>No games right now. Kalshi couldn't be reached or nothing is scheduled.</p>}
    </div>
  );
}
