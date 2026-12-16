export const TABS = [
  { href: "/", label: "Feed" },
  { href: "/explore", label: "Explore" },
  { href: "/live", label: "Live" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/social", label: "Social" },
] as const;

export function isActive(href: string, path: string): boolean {
  return href === "/" ? path === "/" : path.startsWith(href);
}

export function searchHref(query: string): string {
  const q = query.trim();
  return q ? `/explore?${new URLSearchParams({ q })}` : "/explore";
}
