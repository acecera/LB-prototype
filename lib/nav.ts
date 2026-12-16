import { isMenuPage } from "./menu";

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

/** Full-screen flows (the menu, making a pick) bring their own controls: no search bar, tab bar or menu button. */
export const hidesChrome = (path: string) => isMenuPage(path) || path === "/pick";
