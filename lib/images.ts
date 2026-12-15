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

/** Only real Kalshi event tickers are passed on to Kalshi. */
export function isEventTicker(value: string): boolean {
  return /^KX[A-Z0-9]+-[A-Z0-9]+$/.test(value);
}
