import { browseEvents } from "@/lib/browse";
import { events, polymarketEvents } from "@/lib/catalog";
import { kalshiExplore } from "@/lib/kalshi-live";

// Built like Explore: in the background every 5 minutes, so the pick flow never waits on Kalshi.
export const dynamic = "force-static";
export const revalidate = 300;

/** Markets to pick from: live Kalshi plus Polymarket US, or the saved sample when Kalshi can't be reached. */
export async function GET() {
  const live = await kalshiExplore();
  return Response.json({ live: live.length > 0, events: browseEvents(live.length ? [...live, ...polymarketEvents] : events) });
}
