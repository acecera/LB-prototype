import type { MarketEvent } from "./markets";

/** Kalshi's category tabs, in their order. */
export const CATEGORIES = [
  "For you", "Sports", "Politics", "Elections", "Crypto", "Culture", "Mentions",
  "Economics", "Commodities", "Financials", "Weather", "Tech & Science",
] as const;

export type Category = (typeof CATEGORIES)[number];

// Source category names (lower case) → our tab. Anything else only shows in For you.
const ALIASES: Record<string, Category> = {
  sports: "Sports",
  politics: "Politics",
  world: "Politics",
  elections: "Elections",
  crypto: "Crypto",
  culture: "Culture",
  entertainment: "Culture",
  social: "Culture",
  mentions: "Mentions",
  economics: "Economics",
  commodities: "Commodities",
  financials: "Financials",
  companies: "Financials",
  weather: "Weather",
  "climate and weather": "Weather",
  "science and technology": "Tech & Science",
  "tech & science": "Tech & Science",
};

export function categoryOf(source: string): Category | null {
  return ALIASES[source.toLowerCase()] ?? null;
}

const volume24h = (e: MarketEvent) => e.outcomes.reduce((sum, o) => sum + (o.volume24h ?? 0), 0);

const matches = (e: MarketEvent, q: string) =>
  e.title.toLowerCase().includes(q) || e.outcomes.some((o) => o.name.toLowerCase().includes(q));

/** What Explore shows for a tab and search, most traded in the last 24h first. For you covers every category. */
export function explore(list: MarketEvent[], query: string, category: Category): MarketEvent[] {
  const q = query.trim().toLowerCase();
  return list
    .filter((e) => (category === "For you" || categoryOf(e.category) === category) && (!q || matches(e, q)))
    .sort((a, b) => volume24h(b) - volume24h(a));
}
