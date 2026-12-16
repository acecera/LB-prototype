import { PickFlow } from "@/components/PickFlow";
import { catalog } from "@/lib/catalog";
import type { Side } from "@/lib/feed";
import { kalshiMarket } from "@/lib/kalshi-live";
import { legFrom, type Leg } from "@/lib/slip";

/** The market a Yes/No button pointed at, from the saved sample or live from Kalshi. */
async function incomingLeg(id: string, side: Side): Promise<Leg | undefined> {
  const saved = catalog.get(id);
  if (saved) return legFrom(saved.event, saved.outcome, side);
  if (!id.startsWith("KALSHI:")) return undefined;
  const live = await kalshiMarket(id.slice("KALSHI:".length));
  return live ? legFrom(live.event, live.outcome, side) : undefined;
}

export default async function PickPage({ searchParams }: { searchParams: Promise<{ market?: string; side?: string }> }) {
  const { market, side } = await searchParams;
  const incoming = market ? await incomingLeg(market, side === "NO" ? "NO" : "YES") : undefined;
  return <PickFlow incoming={incoming} />;
}
