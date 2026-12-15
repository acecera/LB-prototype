import { isEventTicker, photoMap } from "@/lib/images";

const KALSHI = "https://api.elections.kalshi.com/trade-api/v2";

/** GET /api/images?event=<Kalshi event ticker> → { code: imageUrl } for each player, live from Kalshi. */
export async function GET(request: Request) {
  const event = new URL(request.url).searchParams.get("event") ?? "";
  if (!isEventTicker(event)) return Response.json({ error: "Unknown event" }, { status: 400 });
  try {
    const res = await fetch(`${KALSHI}/events/${event}/metadata`);
    if (!res.ok) return Response.json({}, { status: 502 });
    return Response.json(photoMap(await res.json()), {
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" },
    });
  } catch {
    return Response.json({}, { status: 502 });
  }
}
