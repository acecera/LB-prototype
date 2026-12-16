import type { FeedCard } from "@/lib/feed";
import { chance } from "@/lib/format";
import { money } from "@/lib/portfolio";
import { game, PHOTO_EVENT, playerProps } from "@/lib/game";
import type { Subject } from "@/lib/subject";
import { PlayerPhoto } from "./PlayerPhoto";
import { Trend } from "./Trend";
import styles from "./Card.module.css";

const teamOf = (alias: string) => (game.away.alias === alias ? game.away : game.home);

function Art({ subject }: { subject: Subject }) {
  if (subject.kind === "game") {
    return (
      <div className={styles.art} style={{ background: `linear-gradient(135deg, ${game.away.color}55, #000 50%, ${game.home.color}55)` }}>
        <div className={styles.matchup}>
          <img src={game.away.logo} alt={game.away.name} className={styles.logo} />
          <span className={styles.vs}>vs</span>
          <img src={game.home.logo} alt={game.home.name} className={styles.logo} />
        </div>
      </div>
    );
  }
  if (subject.kind === "player") {
    const team = teamOf(subject.team);
    const color = playerProps().find((p) => p.name === subject.name)?.color ?? team.color;
    return (
      <div className={styles.art} style={{ background: `radial-gradient(circle at 50% 35%, ${color}66, #000 70%)` }}>
        <div className={styles.player}>
          <PlayerPhoto name={subject.name} code={subject.code} color={color} event={PHOTO_EVENT} size={200} />
          <img src={team.logo} alt={team.name} className={styles.badge} />
        </div>
      </div>
    );
  }
  return (
    <div className={styles.art} style={{ background: "radial-gradient(circle at 50% 35%, #2e7df744, #000 70%)" }}>
      {subject.image && <img src={subject.image} alt="" className={styles.marketImage} />}
    </div>
  );
}

export function CardFront({ card, subject }: { card: FeedCard; subject: Subject }) {
  const { pick } = card;
  const yes = pick.side === "YES";
  return (
    <div className={styles.card}>
      <Art subject={subject} />
      <div className={styles.shade} />
      <div className={styles.body}>
        <div className={styles.chips}>
          <span className="chip">{card.venue}</span>
          <span className="chip chip-event">{card.category}</span>
        </div>
        <p className={styles.question}>{card.question}</p>
        {card.legs ? (
          <ul className={styles.legs}>
            {card.legs.map((leg) => (
              <li key={leg.marketId}>
                <span className={`side ${leg.side === "YES" ? "side-yes" : "side-no"}`}>{leg.side}</span> {leg.outcome}
              </li>
            ))}
          </ul>
        ) : (
          <div className={styles.pick}>
            <span className={`side ${yes ? "side-yes" : "side-no"}`}>{pick.side}</span>
            <span className={styles.outcome}>{card.outcome}</span>
          </div>
        )}
        <div className={styles.odds}>
          <span className={styles.chance}>{chance(card.chance)}</span>
          {!card.legs && <Trend last={card.last} previous={card.previous} flip={!yes} size={22} />}
        </div>
        {card.payout && (
          <p className={styles.payout}>
            {money(card.payout.stake)} pays <b>{money(card.payout.payout)}</b>
            {card.legs ? " if all legs hit" : ""}
          </p>
        )}
        {pick.reason && <p className={styles.reason}>{pick.reason}</p>}
        <div className={styles.byline}>
          <img src="/avatar.jpg" alt="" className={styles.avatar} />
          <div>
            <div className={styles.name}>{pick.trader.name}</div>
            <div className={styles.city}>{pick.trader.city}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
