"use client";

import Link from "next/link";
import { useState } from "react";
import { groupPicks, groups, ME, traders } from "@/lib/social";
import { TraderCircle } from "./TraderCircle";
import styles from "./Social.module.css";

export function Social() {
  const [unfollowed, setUnfollowed] = useState<Set<string>>(new Set());
  const toggle = (handle: string) =>
    setUnfollowed((prev) => {
      const next = new Set(prev);
      if (next.has(handle)) next.delete(handle);
      else next.add(handle);
      return next;
    });

  return (
    <div className={`scroll ${styles.page}`}>
      <Link href="/social/profile" aria-label="Your profile" className={styles.me}>
        <img src={ME.photo} alt="" />
      </Link>
      <h1 className={styles.h1}>Social</h1>

      <span className="label">Your groups</span>
      {groups.map((group) => {
        const latest = groupPicks(group)[0];
        return (
          <Link key={group.slug} href={`/social/groups/${group.slug}`} className={`${styles.card} color-card`}>
            <img src={group.image} alt="" aria-hidden="true" className="wash" />
            <div className={styles.row} style={{ gap: 12 }}>
              <img src={group.image} alt="" className="thumb" />
              <div className={styles.personText}>
                <div className={styles.rowBetween}>
                  <b className={styles.name}>{group.name}</b>
                  <span className={styles.muted}>›</span>
                </div>
                <span className={styles.muted}>
                  {group.memberCount} members · {group.private ? "private" : "public"}
                </span>
              </div>
            </div>
            {latest && (
              <span className={styles.small}>
                Latest: {latest.pick.trader.name} · {latest.pick.side} {latest.outcome}
              </span>
            )}
          </Link>
        );
      })}

      <span className="label">Following</span>
      <div className={styles.list}>
        {traders.map((t) => {
          const following = !unfollowed.has(t.handle);
          return (
            <div key={t.handle} className={styles.person}>
              <TraderCircle name={t.name} handle={t.handle} size={40} />
              <div className={styles.personText}>
                <b>{t.name}</b>
                <span className={styles.muted}>@{t.handle} · {t.city}</span>
              </div>
              <button className={following ? styles.following : styles.follow} onClick={() => toggle(t.handle)}>
                {following ? "Following" : "Follow"}
              </button>
            </div>
          );
        })}
      </div>
      <span className={styles.small}>Sample groups and traders for the prototype.</span>
    </div>
  );
}
