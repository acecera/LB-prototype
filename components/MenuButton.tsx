"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { hidesChrome } from "@/lib/nav";

/** Pinned to the top-left corner of every page except full-screen flows. */
export function MenuButton() {
  if (hidesChrome(usePathname())) return null;
  return (
    <Link href="/menu" aria-label="Menu" className="menuButton">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
        <path d="M4 7h16M4 12h16M4 17h16" />
      </svg>
    </Link>
  );
}
