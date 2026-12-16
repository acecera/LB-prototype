interface Metadata {
  market_details?: { market_ticker: string; image_url?: string }[];
}

/** Each player's Kalshi code (the third part of a prop's ticker, e.g. SASVWEMBANYAMA1) → their image. */
export function photoMap(metadata: Metadata): Record<string, string> {
  const photos: Record<string, string> = {};
  for (const market of metadata.market_details ?? []) {
    const code = market.market_ticker.split("-")[2];
    if (code && market.image_url) photos[code] ??= market.image_url;
  }
  return photos;
}

/** Each market's own image (a team logo, a player's photo), by outcome id. Kalshi's generic fallback icons are left out. */
export function outcomeImages(metadata: Metadata): Map<string, string> {
  const images = new Map<string, string>();
  for (const market of metadata.market_details ?? []) {
    if (market.image_url && !market.image_url.includes("fallback")) images.set(`KALSHI:${market.market_ticker}`, market.image_url);
  }
  return images;
}

/** Only real Kalshi event tickers are passed on to Kalshi. */
export function isEventTicker(value: string): boolean {
  return /^KX[A-Z0-9]+-[A-Z0-9]+$/.test(value);
}
