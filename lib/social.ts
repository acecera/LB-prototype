import groupsData from "@/data/groups.json";
import picks from "@/data/picks.json";
import { toCard, type FeedCard, type Pick, type Trader } from "./feed";

/** The person using the prototype. Name and handle are placeholders until there are accounts. */
export const ME = { name: "You", handle: "you", city: "Chicago", photo: "/avatar.jpg" };

export interface Group {
  slug: string;
  name: string;
  /** What the group is about, as a Kalshi category image. */
  image: string;
  private: boolean;
  memberCount: number;
  members: string[];
  pickIds: string[];
  leaderboard: [handle: string, record: string][];
}

const samplePicks = picks as Pick[];

export const groups = groupsData.groups as Group[];

export const groupBySlug = (slug: string) => groups.find((g) => g.slug === slug);

/** Each trader once, by name. */
export function tradersFrom(list: Pick[]): Trader[] {
  const byHandle = new Map(list.map((p) => [p.trader.handle, p.trader]));
  return [...byHandle.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export const traders = tradersFrom(samplePicks);

export const traderByHandle = (handle: string) => traders.find((t) => t.handle === handle);

/** The picks shared in a group, in the order they were shared. */
export function groupPicks(group: Group): FeedCard[] {
  return group.pickIds
    .map((id) => samplePicks.find((p) => p.id === id))
    .flatMap((pick) => (pick ? [toCard(pick)] : []))
    .filter((card): card is FeedCard => card !== null);
}
