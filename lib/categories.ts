import type { MarketEvent } from "./markets";

/** Kalshi's category tabs, in their order. */
export const CATEGORIES = [
  "For you", "Sports", "Politics", "Elections", "Crypto", "Culture", "Mentions",
  "Economics", "Commodities", "Financials", "Weather", "Tech & Science",
] as const;

export type Category = (typeof CATEGORIES)[number];

/** Kalshi's own category names behind each tab. For you draws from all of them. */
export const SOURCES: Record<Exclude<Category, "For you">, string[]> = {
  Sports: ["Sports"],
  Politics: ["Politics"],
  Elections: ["Elections"],
  Crypto: ["Crypto"],
  Culture: ["Entertainment", "Social"],
  Mentions: ["Mentions"],
  Economics: ["Economics"],
  Commodities: ["Commodities"],
  Financials: ["Financials", "Companies", "Business"],
  Weather: ["Climate and Weather"],
  "Tech & Science": ["Science and Technology", "Health"],
};

// Source category names (lower case) → tab. Covers Polymarket US's lower-case names too.
const ALIASES = new Map<string, Category>(
  Object.entries(SOURCES).flatMap(([tab, names]) => [
    [tab.toLowerCase(), tab as Category],
    ...names.map((name): [string, Category] => [name.toLowerCase(), tab as Category]),
  ]),
);

export function categoryOf(source: string): Category | null {
  return ALIASES.get(source.toLowerCase()) ?? null;
}

const volume24h = (e: MarketEvent) => e.volume24h ?? e.outcomes.reduce((sum, o) => sum + (o.volume24h ?? 0), 0);

const matches = (e: MarketEvent, q: string) =>
  e.title.toLowerCase().includes(q) || e.outcomes.some((o) => o.name.toLowerCase().includes(q));

/** What Explore shows for a tab and search, most traded in the last 24h first. For you covers every category. */
export function explore(list: MarketEvent[], query: string, category: Category): MarketEvent[] {
  const q = query.trim().toLowerCase();
  return list
    .filter((e) => (category === "For you" || categoryOf(e.category) === category) && (!q || matches(e, q)))
    .sort((a, b) => volume24h(b) - volume24h(a));
}
