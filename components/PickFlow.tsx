"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Side } from "@/lib/feed";
import { cents, chance } from "@/lib/format";
import type { MarketEvent } from "@/lib/markets";
import { MAX_REASON, saveMyPick } from "@/lib/my-picks";
import { money, signedMoney } from "@/lib/portfolio";
import {
  addLeg, cardFromSlip, combinedChance, DEFAULT_STAKE, flipLeg, isFull, legFrom, loadSlip, MAX_LEGS, payout, priceOf, removeLeg,
  saveSlip, type Leg,
} from "@/lib/slip";
import styles from "./PickFlow.module.css";

const STEPS = ["Market", "Legs", "Why", "Review"] as const;
const SHOWN_EVENTS = 30;
const SHOWN_OUTCOMES = 3;

function matches(event: MarketEvent, query: string) {
  const q = query.trim().toLowerCase();
  return !q || event.title.toLowerCase().includes(q) || event.outcomes.some((o) => o.name.toLowerCase().includes(q));
}

/** Step 1: tap YES or NO on any outcome to put it on the slip. */
function MarketStep({ slip, onPick }: { slip: Leg[]; onPick: (event: MarketEvent, outcomeId: string, side: Side) => void }) {
  const [events, setEvents] = useState<MarketEvent[] | null>(null);
  const [query, setQuery] = useState("");
  useEffect(() => {
    fetch("/api/markets")
      .then((res) => res.json())
      .then((data) => setEvents(data.events))
      .catch(() => setEvents([]));
  }, []);
  const sideOn = (marketId: string) => slip.find((l) => l.marketId === marketId)?.side;
  const shown = (events ?? []).filter((e) => matches(e, query)).slice(0, SHOWN_EVENTS);

  return (
    <>
      <input
        type="search"
        className={styles.search}
        placeholder="Search markets"
        aria-label="Search markets"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {events === null && <p className={styles.muted}>Loading markets…</p>}
      {isFull(slip) && <p className={styles.note}>Your slip is full ({MAX_LEGS} legs). Remove one to add another.</p>}
      {shown.map((event) => (
        <section key={event.id} className={`${styles.card} color-card`}>
          {event.image && <img src={event.image} alt="" aria-hidden="true" className="wash" />}
          <div className={styles.head}>
            {event.image && <img src={event.image} alt="" className="thumb" />}
            <div className={styles.headText}>
              <span className="label">{event.venue} · {event.category}</span>
              <b>{event.title}</b>
            </div>
          </div>
          {event.outcomes.slice(0, SHOWN_OUTCOMES).map((o) => (
            <div key={o.id} className={styles.outcome}>
              <span className={styles.outcomeName}>
                {o.image && <img src={o.image} alt="" className={styles.outcomeImage} />}
                {o.name}
              </span>
              {(["YES", "NO"] as const).map((side) => (
                <button
                  key={side}
                  className={sideOn(o.id) === side ? (side === "YES" ? styles.yesOn : styles.noOn) : side === "YES" ? styles.yes : styles.no}
                  aria-pressed={sideOn(o.id) === side}
                  onClick={() => onPick(event, o.id, side)}
                >
                  {side === "YES" ? "Yes" : "No"} {cents(side === "YES" ? o.yesPrice : o.noPrice)}
                </button>
              ))}
            </div>
          ))}
        </section>
      ))}
      {events !== null && shown.length === 0 && <p className={styles.muted}>No markets match.</p>}
    </>
  );
}

function LegRow({ leg, onFlip, onRemove }: { leg: Leg; onFlip?: () => void; onRemove?: () => void }) {
  return (
    <div className={styles.leg}>
      {leg.image && <img src={leg.image} alt="" className={styles.legImage} />}
      <div className={styles.headText}>
        <span className={styles.small}>{leg.question}</span>
        <b>
          <button
            className={leg.side === "YES" ? "side side-yes" : "side side-no"}
            onClick={onFlip}
            disabled={!onFlip}
            aria-label={onFlip ? `Switch to ${leg.side === "YES" ? "NO" : "YES"}` : undefined}
          >
            {leg.side}
          </button>{" "}
          {leg.outcome}
        </b>
      </div>
      <span className={styles.price}>{cents(priceOf(leg))}</span>
      {onRemove && (
        <button className={styles.remove} aria-label={`Remove ${leg.outcome}`} onClick={onRemove}>
          ✕
        </button>
      )}
    </div>
  );
}

function Payout({ slip, stake, onStake }: { slip: Leg[]; stake: number; onStake?: (stake: number) => void }) {
  const result = payout(slip, stake);
  return (
    <div className={styles.payout}>
      <div className={styles.rowBetween}>
        <span className={styles.muted}>Chance all legs hit (estimate)</span>
        <b>{chance(combinedChance(slip))}</b>
      </div>
      <div className={styles.rowBetween}>
        <label className={styles.stake}>
          Play $
          <input
            type="number"
            min={1}
            inputMode="decimal"
            value={stake}
            readOnly={!onStake}
            onChange={(e) => onStake?.(Math.max(0, Number(e.target.value)))}
          />
        </label>
        <span>
          pays <b className={styles.win}>{money(result.payout)}</b> <span className={styles.small}>({signedMoney(result.profit)})</span>
        </span>
      </div>
    </div>
  );
}

export function PickFlow({ incoming }: { incoming?: Leg }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [slip, setSlip] = useState<Leg[]>([]);
  const [reason, setReason] = useState("");
  const [stake, setStake] = useState(DEFAULT_STAKE);
  const [notify, setNotify] = useState(true);

  // The slip lasts while you browse; a Yes/No button elsewhere in the app adds its leg here.
  useEffect(() => {
    const saved = loadSlip();
    const next = incoming ? addLeg(saved, incoming) : saved;
    setSlip(next);
    saveSlip(next);
    if (incoming) router.replace("/pick");
  }, [incoming, router]);

  const update = (next: Leg[]) => {
    setSlip(next);
    saveSlip(next);
  };
  const pick = (event: MarketEvent, outcomeId: string, side: Side) => {
    const outcome = event.outcomes.find((o) => o.id === outcomeId)!;
    const current = slip.find((l) => l.marketId === outcomeId);
    update(current?.side === side ? removeLeg(slip, outcomeId) : addLeg(slip, legFrom(event, outcome, side)));
  };
  const post = () => {
    saveMyPick(cardFromSlip(slip, reason, stake, Date.now()));
    update([]);
    router.push("/");
  };
  const legs = `${slip.length} ${slip.length === 1 ? "leg" : "legs"}`;

  return (
    <div className={styles.flow}>
      <header className={styles.top}>
        {step > 0 ? (
          <button className={styles.round} aria-label="Back" onClick={() => setStep(step - 1)}>‹</button>
        ) : (
          <button className={styles.round} aria-label="Close" onClick={() => router.push("/")}>✕</button>
        )}
        <h1 className={styles.h1}>New pick</h1>
        <span className={styles.spacer} />
      </header>
      <ol className={styles.progress} aria-label="Steps">
        {STEPS.map((name, i) => (
          <li key={name} className={i <= step ? styles.stepOn : styles.step} aria-current={i === step ? "step" : undefined}>
            <span className={styles.bar} />
            {name}
          </li>
        ))}
      </ol>

      <div className={`scroll ${styles.body}`}>
        {step === 0 && <MarketStep slip={slip} onPick={pick} />}

        {step === 1 && (
          <>
            <span className="label">Your slip · {legs} · tap a side to switch it</span>
            {slip.map((leg) => (
              <LegRow
                key={leg.marketId}
                leg={leg}
                onFlip={() => update(flipLeg(slip, leg.marketId))}
                onRemove={() => update(removeLeg(slip, leg.marketId))}
              />
            ))}
            {slip.length === 0 && <p className={styles.muted}>Your slip is empty.</p>}
            {!isFull(slip) && (
              <button className={styles.addLeg} onClick={() => setStep(0)}>
                + Add {slip.length ? "another leg" : "a leg"}
              </button>
            )}
            {slip.length > 0 && <Payout slip={slip} stake={stake} onStake={setStake} />}
          </>
        )}

        {step === 2 && (
          <label className={styles.why}>
            <span className="label">Why? (optional, shown on your card)</span>
            <textarea
              rows={6}
              maxLength={MAX_REASON}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="What makes you sure? You can skip this."
            />
            <span className={styles.small}>{reason.length} / {MAX_REASON}</span>
          </label>
        )}

        {step === 3 && (
          <>
            <span className="label">{slip.length > 1 ? `${legs} · all must hit` : "Your pick"}</span>
            {slip.map((leg) => (
              <LegRow key={leg.marketId} leg={leg} />
            ))}
            <Payout slip={slip} stake={stake} />
            {reason.trim() && (
              <div className={styles.card}>
                <span className="label">Why</span>
                <p className={styles.reasonText}>{reason.trim()}</p>
              </div>
            )}
            <label className={styles.option}>
              <span>Notify my followers</span>
              <input type="checkbox" role="switch" checked={notify} onChange={(e) => setNotify(e.target.checked)} className={styles.switch} />
            </label>
            <p className={styles.note}>
              Picks are shared opinions. No money is placed through Luck Box; the payout is an estimate from today&apos;s prices.
            </p>
          </>
        )}
      </div>

      <footer className={styles.slipBar}>
        {step < 3 ? (
          <>
            <div className={styles.slipText}>
              <b>{slip.length ? legs : "Slip empty"}</b>
              {slip.length > 0 && (
                <span className={styles.small}>
                  {money(stake)} pays {money(payout(slip, stake).payout)}
                </span>
              )}
            </div>
            <button className={styles.next} disabled={slip.length === 0} onClick={() => setStep(step + 1)}>
              Next: {STEPS[step + 1]}
            </button>
          </>
        ) : (
          <button className={styles.post} disabled={slip.length === 0} onClick={post}>
            Post pick
          </button>
        )}
      </footer>
    </div>
  );
}
