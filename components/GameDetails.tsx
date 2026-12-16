"use client";

import { useState } from "react";
import { chance, tipOff } from "@/lib/format";
import { game, gameLines, PHOTO_EVENT, playerProps, seasonAverage, STAT_LABEL, STATS, type PlayerProps, type Stat, type Team } from "@/lib/game";
import { PlayerPhoto } from "./PlayerPhoto";
import { Trend } from "./Trend";
import styles from "./Details.module.css";

function TeamBlock({ team }: { team: Team }) {
  return (
    <div className={styles.team}>
      <img src={team.logo} alt="" className={styles.teamLogo} />
      <b>{team.market}</b>
      <span className={styles.record}>{team.record}</span>
      <span className={styles.muted}>
        {team.streak} · {team.confRank}
        {ordinal(team.confRank)} {team.conference}
      </span>
    </div>
  );
}

const ordinal = (n: number) => (n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th");

function Ladder({ items }: { items: { id: string; label: string; chance: number; previous: number }[] }) {
  return (
    <div className={styles.ladder}>
      {items.map((item) => (
        <a key={item.id} href={`/pick?market=${encodeURIComponent(item.id)}&side=YES`} className={styles.rung}>
          <b>{item.label}</b>
          <span>
            {chance(item.chance)} <Trend last={item.chance} previous={item.previous} size={10} />
          </span>
        </a>
      ))}
    </div>
  );
}

export function GameMatchup() {
  const live = game.status !== "created" && game.status !== "scheduled";
  return (
    <section className={styles.matchup}>
      <TeamBlock team={game.away} />
      <div className={styles.score}>
        <span className={styles.scoreNum}>
          {game.away.points} – {game.home.points}
        </span>
        <span className={styles.muted}>{live ? game.status : tipOff(game.scheduled)}</span>
        <span className={styles.muted}>@ {game.home.market}</span>
      </div>
      <TeamBlock team={game.home} />
    </section>
  );
}

export function GameMarkets({ onPlayer }: { onPlayer: (player: PlayerProps) => void }) {
  const [stat, setStat] = useState<Stat>("points");
  const lines = gameLines();
  const props = playerProps().filter((p) => p.stats[stat].length);

  return (
    <>
      <section className={styles.panel}>
        <span className="label">Winner</span>
        <div className={styles.twoUp}>
          {lines.winner.map((line) => (
            <a key={line.id} href={`/pick?market=${encodeURIComponent(line.id)}&side=YES`} className={styles.winner}>
              <span>{line.label}</span>
              <b className={styles.big}>
                {chance(line.chance)} <Trend last={line.chance} previous={line.previous} />
              </b>
            </a>
          ))}
        </div>
      </section>
      <section className={styles.panel}>
        <div className={styles.rowBetween}>
          <span className="label">Spread · {game.away.market} wins by</span>
          <span className={styles.muted}>{lines.spread.length} lines</span>
        </div>
        <Ladder items={lines.spread} />
      </section>
      <section className={styles.panel}>
        <div className={styles.rowBetween}>
          <span className="label">Total points · over</span>
          <span className={styles.muted}>{lines.total.length} lines</span>
        </div>
        <Ladder items={lines.total} />
      </section>

      <div className={styles.rowBetween}>
        <span className="label">Player props</span>
      </div>
      <div className={styles.tabs} role="tablist">
        {STATS.map((s) => (
          <button key={s} role="tab" aria-selected={s === stat} className={s === stat ? styles.tabOn : styles.tab} onClick={() => setStat(s)}>
            {STAT_LABEL[s]}
          </button>
        ))}
      </div>
      {props.map((p) => (
        <section key={p.name} className={styles.panel}>
          <button className={styles.playerRow} onClick={() => onPlayer(p)}>
            <PlayerPhoto name={p.name} code={p.code} color={p.color} event={PHOTO_EVENT} size={40} />
            <span className={styles.playerName}>{p.name}</span>
            <span className={styles.muted}>
              {p.team} · avg {seasonAverage(p.name, stat)?.toFixed(1) ?? "–"} ›
            </span>
          </button>
          <Ladder items={p.stats[stat].map((prop) => ({ ...prop, label: `${prop.line}+` }))} />
        </section>
      ))}
    </>
  );
}
