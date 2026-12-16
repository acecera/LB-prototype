import { events } from "./catalog";
import type { MarketEvent } from "./markets";
import { isGameMarket } from "./subject";

/** Events to browse: tonight's game left out (it has its own card), Polymarket US markets joined by question. */
export function browseEvents(list: MarketEvent[] = events): MarketEvent[] {
  const joined = new Map<string, MarketEvent>();
  for (const event of list) {
    if (isGameMarket(event.id)) continue;
    const key = event.venue === "Polymarket US" ? `POLYMARKET_US:${slugify(event.title)}` : event.id;
    const existing = joined.get(key);
    if (existing) existing.outcomes.push(...event.outcomes);
    else joined.set(key, { ...event, id: key, outcomes: [...event.outcomes] });
  }
  return [...joined.values()].map((e) => ({ ...e, outcomes: e.outcomes.sort((a, b) => b.chance - a.chance) }));
}

const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** An event id as a URL segment: the exchange prefix's colon becomes a dot. */
export const eventSlug = (id: string) => id.replace(":", ".");

export function eventFromSlug(slug: string): MarketEvent | undefined {
  const id = slug.replace(".", ":");
  return browseEvents().find((e) => e.id === id);
}
