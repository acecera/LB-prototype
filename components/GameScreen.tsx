"use client";

import Link from "next/link";
import { useState } from "react";
import type { PlayerProps } from "@/lib/game";
import { GameMarkets, GameMatchup } from "./GameDetails";
import { PlayerSheet } from "./PlayerSheet";
import styles from "./Details.module.css";

export function GameScreen() {
  const [player, setPlayer] = useState<PlayerProps | null>(null);
  return (
    <>
      <div className={`scroll ${styles.scroll}`}>
        <Link href="/explore" className={styles.back}>← Explore</Link>
        <span className="label">Kalshi · NBA</span>
        <GameMatchup />
        <GameMarkets onPlayer={setPlayer} />
      </div>
      {player && <PlayerSheet player={player} onClose={() => setPlayer(null)} />}
    </>
  );
}
