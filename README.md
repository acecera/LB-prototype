# Luck Box prototype

A clickable prototype of Luck Box, a social app for picks on Kalshi and Polymarket US markets.
It runs on a snapshot of real market data (`data/`), pulled from the exchanges' public APIs on Dec 15, 2026.
No API keys are needed.

## Run it

```
npm install
npm run dev     # http://localhost:3000
npm test        # unit tests for prices, chances and market data
```

## Deploy

Import the repo in Vercel (Add New → Project). It is detected as Next.js; no settings needed.

## Notes

- Polymarket US lists `outcomes` / `outcomePrices` in no fixed order. Read YES from `marketSides`
  (`lib/markets.ts`, `polymarketYesPrice`).
- Market ids are `KALSHI:<ticker>` or `POLYMARKET_US:<slug>`, so picks keep their exchange's own id.
