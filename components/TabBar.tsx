"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Feed", icon: <rect x="5" y="3" width="14" height="18" rx="3" /> },
  { href: "/markets", label: "Markets", icon: <path d="M4 6h16M4 12h16M4 18h10" /> },
  { href: "/pick", label: "Pick", icon: <path d="M12 5v14M5 12h14" /> },
  {
    href: "/groups",
    label: "Groups",
    icon: <path d="M9 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19c1-3 3.5-5 6-5s5 2 6 5M17 12.5a2.5 2.5 0 1 0 0-5M15 15c2 0 4 1.5 5 4" />,
  },
  { href: "/profile", label: "Profile", icon: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /> },
];

export function TabBar() {
  const path = usePathname();
  return (
    <nav className="tabbar" aria-label="Main">
      {TABS.map((tab) => {
        const active = tab.href === "/" ? path === "/" : path.startsWith(tab.href);
        return (
          <Link key={tab.href} href={tab.href} className="tab" aria-current={active ? "page" : undefined}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {tab.icon}
            </svg>
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
