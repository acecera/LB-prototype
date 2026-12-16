import { Suspense } from "react";
import { Markets } from "@/components/Markets";
import { browseEvents } from "@/lib/browse";
import { events, polymarketEvents } from "@/lib/catalog";
import { openKalshiEvents } from "@/lib/kalshi-live";

export const revalidate = 300;

export default async function ExplorePage() {
  const live = await openKalshiEvents();
  const list = browseEvents(live.length ? [...live, ...polymarketEvents] : events);
  return (
    <Suspense>
      <Markets events={list} live={live.length > 0} />
    </Suspense>
  );
}
