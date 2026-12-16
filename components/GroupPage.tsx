"use client";

import Link from "next/link";
import { useState } from "react";
import { groupPicks, ME, traderByHandle, type Group } from "@/lib/social";
import { PickRow } from "./PickRow";
import { TraderCircle } from "./TraderCircle";
import styles from "./Social.module.css";

type Tab = "Picks" | "Chat" | "Leaderboard";

const nameOf = (handle: string) => (handle === ME.handle ? ME.name : traderByHandle(handle)?.name ?? handle);

function Leaderboard({ group, title }: { group: Group; title: string }) {
  return (
    <div className={styles.card} style={{ gap: 10 }}>
      <span className="label">{title}</span>
      {group.leaderboard.map(([handle, record], i) => (
        <div key={handle} className={styles.row} style={{ fontSize: 14 }}>
          <span className={styles.muted} style={{ width: 16 }}>{i + 1}</span>
          <TraderCircle name={nameOf(handle)} handle={handle} size={28} />
          <b style={{ flex: 1 }}>{nameOf(handle)}</b>
          <span>{record}</span>
        </div>
      ))}
    </div>
  );
}

export function GroupPage({ group }: { group: Group }) {
  const [tab, setTab] = useState<Tab>("Picks");
  const shown = group.members.slice(0, 4);
  const more = group.memberCount - shown.length;

  return (
    <div className={`scroll ${styles.page}`}>
      <div className={styles.top}>
        <Link href="/social" aria-label="Back to Social" className={styles.back}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </Link>
        <div className={styles.personText}>
          <h1 className={styles.h1} style={{ fontSize: 20 }}>{group.name}</h1>
          <span className={styles.muted}>
            {group.memberCount} members · {group.private ? "private" : "public"}
          </span>
        </div>
        <button className={styles.invite}>Invite</button>
      </div>

      <div className={styles.stack}>
        {shown.map((handle) => (
          <TraderCircle key={handle} name={nameOf(handle)} handle={handle} />
        ))}
        {more > 0 && <span className={styles.more}>+{more}</span>}
      </div>

      <div role="tablist" className={styles.tabs}>
        {(["Picks", "Chat", "Leaderboard"] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? styles.tabOn : styles.tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {tab === "Picks" && (
        <>
          <Leaderboard group={group} title="Top this month · sample" />
          <span className="label">Shared in the group</span>
          {groupPicks(group).map((card) => (
            <PickRow key={card.pick.id} card={card} by={card.pick.trader.name} />
          ))}
        </>
      )}
      {tab === "Leaderboard" && <Leaderboard group={group} title="This month · sample" />}
    </div>
  );
}
