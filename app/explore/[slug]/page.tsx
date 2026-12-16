import { notFound } from "next/navigation";
import { EventDetail } from "@/components/EventDetail";
import { browseEvents, eventFromSlug, eventSlug } from "@/lib/browse";
import { kalshiEvent } from "@/lib/kalshi-live";

export const revalidate = 300;

export function generateStaticParams() {
  return browseEvents().map((e) => ({ slug: eventSlug(e.id) }));
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = decodeURIComponent((await params).slug);
  const ticker = slug.startsWith("KALSHI.") ? slug.slice("KALSHI.".length) : null;
  const live = ticker ? await kalshiEvent(ticker) : null;
  const event = (live && browseEvents([live])[0]) ?? eventFromSlug(slug);
  if (!event) notFound();
  return <EventDetail event={event} />;
}
