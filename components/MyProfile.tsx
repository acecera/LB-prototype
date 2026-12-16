"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FeedCard } from "@/lib/feed";
import { loadMyPicks } from "@/lib/my-picks";
import { ME, traders } from "@/lib/social";
import { PickRow } from "./PickRow";
import styles from "./Social.module.css";

// Sample record from the design, until picks settle against real accounts.
const RECORD_BY_CATEGORY: [string, number, string][] = [
  ["Sports", 72, "8-3"],
  ["Elections", 60, "3-2"],
  ["Economics", 50, "1-1"],
];

export function MyProfile() {
  const [mine, setMine] = useState<FeedCard[]>([]);
  const [tab, setTab] = useState<"open" | "settled">("open");
  useEffect(() => setMine(loadMyPicks()), []);

  return (
    <div className={`scroll ${styles.page}`}>
      <div className={styles.top}>
        <Link href="/social" aria-label="Back to Social" className={styles.back}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </Link>
      </div>

      <div className={styles.profileHead}>
        <img src={ME.photo} alt="" className={styles.photo} />
        <div className={styles.personText}>
          <h1 className={styles.h1} style={{ fontSize: 22 }}>{ME.name}</h1>
          <span className={styles.muted}>@{ME.handle} · {ME.city}</span>
          <span className={styles.muted}>
            <b>0</b> followers · <b>{traders.length}</b> following
          </span>
        </div>
      </div>
      <p className={styles.empty}>Add a bio so people know what you pick.</p>
      <div className={styles.twoUp}>
        <button className={styles.outline}>Edit profile</button>
        <button className={styles.outline}>Share profile</button>
      </div>

      <div className={styles.card} style={{ gap: 12 }}>
        <div className={styles.rowBetween}>
          <span className="label">Pick record · sample</span>
          <span className={styles.small}>Last 90 days</span>
        </div>
        <div className={styles.stats}>
          <span className={styles.stat}><b style={{ color: "var(--accent)" }}>67%</b><span className={styles.small}>Called</span></span>
          <span className={styles.stat}><b>12-6</b><span className={styles.small}>Won-lost</span></span>
          <span className={styles.stat}><b>{mine.length}</b><span className={styles.small}>Open</span></span>
          <span className={styles.stat}><b style={{ color: "var(--yes)" }}>W3</b><span className={styles.small}>Streak</span></span>
        </div>
        {RECORD_BY_CATEGORY.map(([category, width, record]) => (
          <div key={category} className={styles.row} style={{ fontSize: 13 }}>
            <span style={{ width: 84 }}>{category}</span>
            <span className={styles.bar}><span style={{ width: `${width}%` }} /></span>
            <span className={styles.muted} style={{ width: 40, textAlign: "right" }}>{record}</span>
          </div>
        ))}
      </div>

      <div role="tablist" className={styles.tabs}>
        <button role="tab" aria-selected={tab === "open"} className={tab === "open" ? styles.tabOn : styles.tab} onClick={() => setTab("open")}>
          Open ({mine.length})
        </button>
        <button role="tab" aria-selected={tab === "settled"} className={tab === "settled" ? styles.tabOn : styles.tab} onClick={() => setTab("settled")}>
          Settled (0)
        </button>
      </div>
      {tab === "open" && mine.map((card) => <PickRow key={card.pick.id} card={card} />)}
      {tab === "open" && mine.length === 0 && <p className={styles.empty}>No open picks yet. Tap + on the feed to make one.</p>}
      {tab === "settled" && <p className={styles.empty}>Settled picks show here once their markets close.</p>}
    </div>
  );
}
