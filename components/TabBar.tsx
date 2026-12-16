"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { isMenuPage } from "@/lib/menu";
import { isActive, TABS } from "@/lib/nav";

const ICONS: Record<string, ReactNode> = {
  Feed: <rect x="5" y="3" width="14" height="18" rx="3" />,
  Explore: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z" />,
  Live: <path d="M3 12h4l2-6 4 12 2-6h6" />,
  Portfolio: <path d="M4 7h16v12H4zM8 7V5h8v2M4 12h16" />,
  Social: <path d="M9 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19c1-3 3.5-5 6-5s5 2 6 5M17 12.5a2.5 2.5 0 1 0 0-5M15 15c2 0 4 1.5 5 4" />,
};

export function TabBar() {
  const path = usePathname();
  if (isMenuPage(path)) return null;
  return (
    <nav className="tabbar" aria-label="Main">
      {TABS.map((tab) => (
        <Link key={tab.href} href={tab.href} className="tab" aria-current={isActive(tab.href, path) ? "page" : undefined}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            {ICONS[tab.label]}
          </svg>
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
