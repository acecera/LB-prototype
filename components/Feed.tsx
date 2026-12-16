"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { FeedCard } from "@/lib/feed";
import { loadMyPicks } from "@/lib/my-picks";
import { subjectOf } from "@/lib/subject";
import { CardFront } from "./CardFront";
import { Details } from "./Details";
import { TraderProfile } from "./TraderProfile";
import styles from "./Feed.module.css";

const SWIPE = 80;
const DOUBLE_TAP_MS = 300;

type Overlay = "details" | "profile" | null;

export function Feed({ cards: sample }: { cards: FeedCard[] }) {
  const [mine, setMine] = useState<FeedCard[]>([]);
  useEffect(() => setMine(loadMyPicks()), []);
  const cards = [...mine, ...sample];
  const [index, setIndex] = useState(0);
  const [drag, setDrag] = useState({ x: 0, y: 0 });
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [burst, setBurst] = useState(0);
  const start = useRef<{ x: number; y: number; axis: "x" | "y" | null } | null>(null);
  const lastTap = useRef(0);

  const card = cards[index];
  if (!card) {
    return (
      <div className={styles.empty}>
        <h1>You're all caught up</h1>
        <p>{liked.size} liked · {cards.length} picks seen</p>
        <button className={styles.again} onClick={() => setIndex(0)}>Start over</button>
      </div>
    );
  }
  const subject = subjectOf(card);
  const isLiked = liked.has(card.pick.id);

  const go = (step: number) => setIndex((i) => Math.max(0, Math.min(cards.length, i + step)));
  const like = () => {
    setLiked((prev) => new Set(prev).add(card.pick.id));
    setBurst((n) => n + 1);
  };
  const toggleLike = () =>
    setLiked((prev) => {
      const next = new Set(prev);
      if (next.has(card.pick.id)) next.delete(card.pick.id);
      else next.add(card.pick.id);
      return next;
    });

  function onPointerDown(event: PointerEvent) {
    if ((event.target as HTMLElement).closest("button, a")) return;
    start.current = { x: event.clientX, y: event.clientY, axis: null };
  }
  function onPointerMove(event: PointerEvent) {
    const s = start.current;
    if (!s) return;
    const x = event.clientX - s.x;
    const y = event.clientY - s.y;
    if (!s.axis && Math.hypot(x, y) > 10) s.axis = Math.abs(x) > Math.abs(y) ? "x" : "y";
    if (s.axis === "x") setDrag({ x, y: 0 });
    if (s.axis === "y") setDrag({ x: 0, y });
  }
  function onPointerUp() {
    const s = start.current;
    start.current = null;
    if (!s) return;
    const { x, y } = drag;
    setDrag({ x: 0, y: 0 });
    if (s.axis === "x" && x > SWIPE) return setOverlay("details");
    if (s.axis === "x" && x < -SWIPE) return setOverlay("profile");
    if (s.axis === "y" && y < -SWIPE) return go(1);
    if (s.axis === "y" && y > SWIPE) return go(-1);
    if (!s.axis) {
      const now = Date.now();
      if (now - lastTap.current < DOUBLE_TAP_MS) like();
      lastTap.current = now;
    }
  }

  return (
    <div className={styles.deck} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
      <div
        className={styles.top}
        style={{
          transform: `translate(${drag.x}px, ${drag.y}px)`,
          transition: start.current ? "none" : "transform 200ms ease",
        }}
      >
        <CardFront card={card} subject={subject} />
      </div>

      {drag.x > 30 && <span className={`${styles.hint} ${styles.hintRight}`}>Details</span>}
      {drag.x < -30 && <span className={`${styles.hint} ${styles.hintLeft}`}>Profile</span>}
      {burst > 0 && <span key={burst} className={styles.burst} aria-hidden="true">♥</span>}

      <div className={styles.header}>
        <div className={styles.feeds}>
          <span>For you</span>
          <span className={styles.dim}>Following</span>
          <Link href="/pick" aria-label="New pick" className={styles.newPick}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </Link>
        </div>
        <span className={styles.note}>Prototype · real market data from Dec 15</span>
      </div>

      <div className={styles.rail}>
        <button aria-label={isLiked ? "Unlike" : "Like"} className={isLiked ? styles.railOn : styles.railBtn} onClick={toggleLike}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill={isLiked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
          </svg>
          {card.pick.likes + (isLiked ? 1 : 0)}
        </button>
        <button aria-label="Pass" className={styles.railBtn} onClick={() => go(1)}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
          Pass
        </button>
        <button aria-label="Details" className={styles.railBtn} onClick={() => setOverlay("details")}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M4 6h16M4 12h16M4 18h10" />
          </svg>
          Details
        </button>
        <button aria-label="Share" className={styles.railBtn}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M12 4v12M7 9l5-5 5 5M5 14v6h14v-6" />
          </svg>
          Share
        </button>
      </div>

      {overlay === "details" && <Details card={card} subject={subject} onClose={() => setOverlay(null)} />}
      {overlay === "profile" && <TraderProfile card={card} picks={cards} onClose={() => setOverlay(null)} />}
    </div>
  );
}
