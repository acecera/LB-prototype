import portfolio from "@/data/portfolio.json";
import { PortfolioScreen, type Row } from "@/components/PortfolioScreen";
import { catalog } from "@/lib/catalog";
import { kalshiMarket } from "@/lib/kalshi-live";
import { valued, type Position } from "@/lib/portfolio";

export const revalidate = 60;

/** Open and pending positions at Kalshi's price now; closed ones, or Kalshi down, from the saved sample. */
async function marketFor(position: Position) {
  if (position.status !== "closed" && position.marketId.startsWith("KALSHI:")) {
    const live = await kalshiMarket(position.marketId.slice("KALSHI:".length));
    if (live) {
      const { outcomes, ...event } = live.event;
      return { event, outcome: live.outcome };
    }
  }
  return catalog.get(position.marketId);
}

export default async function PortfolioPage() {
  const positions = portfolio.positions as Position[];
  const rows = await Promise.all(
    positions.map(async (position): Promise<Row | null> => {
      const market = await marketFor(position);
      return market ? { position, ...market, valued: valued(position, market.outcome) } : null;
    }),
  );
  return <PortfolioScreen account={{ cash: portfolio.cash, credit: portfolio.credit }} rows={rows.filter((r): r is Row => r !== null)} />;
}
