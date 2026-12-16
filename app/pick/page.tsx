import Link from "next/link";
import { PickForm } from "@/components/PickForm";
import { catalog } from "@/lib/catalog";
import { kalshiMarket } from "@/lib/kalshi-live";

async function findMarket(id: string) {
  const saved = catalog.get(id);
  if (saved) return saved;
  if (!id.startsWith("KALSHI:")) return null;
  const live = await kalshiMarket(id.slice("KALSHI:".length));
  if (!live) return null;
  const { outcomes, ...event } = live.event;
  return { event, outcome: live.outcome };
}

export default async function PickPage({ searchParams }: { searchParams: Promise<{ market?: string; side?: string }> }) {
  const { market = "", side } = await searchParams;
  const found = market ? await findMarket(market) : null;
  if (!found) {
    return (
      <div style={{ padding: "56px 16px", display: "flex", flexDirection: "column", gap: 12 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>New pick</h1>
        <p style={{ margin: 0, color: "var(--text-2)" }}>Choose a market first, then tap Yes or No.</p>
        <Link href="/explore" style={{ color: "var(--accent)", fontWeight: 700 }}>Browse markets on Explore ›</Link>
      </div>
    );
  }
  return <PickForm event={found.event} outcome={found.outcome} side={side === "NO" ? "NO" : "YES"} />;
}
