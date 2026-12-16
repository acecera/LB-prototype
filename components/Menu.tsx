"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { MENU } from "@/lib/menu";
import styles from "./Menu.module.css";

/** The menu: its own page, sliding in from the left. */
export function Menu() {
  const router = useRouter();
  return (
    <nav className={`scroll ${styles.menu}`} aria-label="Menu">
      <div className={styles.top}>
        <h1 className={styles.h1}>Menu</h1>
        <button aria-label="Close menu" className={styles.close} onClick={() => router.back()}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <ul className={styles.list}>
        {MENU.map((item) => (
          <li key={item.slug}>
            <Link href={item.href} className={item.slug === "log-out" ? styles.logOut : styles.item}>
              {item.label}
              {item.slug !== "log-out" && <span aria-hidden="true">›</span>}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
