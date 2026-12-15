import { chance } from "@/lib/format";
import { game, PHOTO_EVENT, seasonAverage, STAT_LABEL, STATS, type PlayerProps } from "@/lib/game";
import playersData from "@/data/game-sascle.json";
import { PlayerPhoto } from "./PlayerPhoto";
import { Trend } from "./Trend";
import styles from "./Details.module.css";

export function PlayerSheet({ player, onClose }: { player: PlayerProps; onClose: () => void }) {
  const team = game.away.alias === player.team ? game.away : game.home;
  const info = playersData.players.find((p) => p.name === player.name);
  return (
    <div className={styles.sheet} role="dialog" aria-label={`${player.name} stats`}>
      <div className={`scroll ${styles.sheetScroll}`}>
        <button className={styles.back} onClick={onClose}>← Back to game</button>
        <div className={styles.playerHead}>
          <PlayerPhoto name={player.name} code={player.code} color={player.color} event={PHOTO_EVENT} size={72} />
          <div>
            <h2 className={styles.h2}>{player.name}</h2>
            <span className={styles.muted}>
              {team.market} {team.name}
              {info?.position ? ` · ${info.position}` : ""}
              {info?.jersey ? ` · #${info.jersey}` : ""}
            </span>
          </div>
        </div>
        <div className={styles.statGrid}>
          {STATS.map((stat) => (
            <div key={stat} className={styles.statBox}>
              <span className="label">{STAT_LABEL[stat]}</span>
              <b>{seasonAverage(player.name, stat)?.toFixed(1) ?? "–"}</b>
            </div>
          ))}
        </div>
        <span className={styles.muted}>
          Season averages · {info?.gamesPlayed ?? "–"} games · {info?.season.minutes?.toFixed(1) ?? "–"} min · Sportradar
        </span>

        {STATS.filter((stat) => player.stats[stat].length).map((stat) => {
          const avg = seasonAverage(player.name, stat);
          return (
            <section key={stat} className={styles.panel}>
              <div className={styles.rowBetween}>
                <span className="label">{STAT_LABEL[stat]} tonight</span>
                <span className={styles.muted}>Avg {avg?.toFixed(1) ?? "–"}</span>
              </div>
              {player.stats[stat].map((prop) => {
                const clears = avg !== null && avg >= prop.line;
                return (
                  <div key={prop.id} className={styles.propRow}>
                    <span className={styles.propLine}>{prop.line}+</span>
                    <span className={clears ? styles.clears : styles.short}>
                      {avg === null ? "" : clears ? "Averages above" : "Averages below"}
                    </span>
                    <span className={styles.propChance}>
                      {chance(prop.chance)} <Trend last={prop.chance} previous={prop.previous} />
                    </span>
                  </div>
                );
              })}
            </section>
          );
        })}
        <span className={styles.muted}>Last-5-game logs come with the next Sportradar pull.</span>
      </div>
    </div>
  );
}
