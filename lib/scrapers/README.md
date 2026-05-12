# Scrapers

Per-chain scraper modules will live here. Each module exports a single
function:

```ts
export async function scrape(): Promise<ScrapedPrice[]> { /* ... */ }
```

### Rules

- **One request per second** per domain (`p-queue` + 1000ms throttle).
- **24h cache** on each URL (`lib/scrapers/cache.ts`, file-backed or Redis).
- Respect `robots.txt`. We only scrape pages already served to end-users.
- Store `source_url` and `checked_at` on every row, so the UI can render the
  *"preț via lidl.ro · actualizat acum 6h"* attribution.
- No detection-evasion (no rotating proxies, no fake user-agents).

### Module status

| Chain      | Module                | Status                          |
| ---------- | --------------------- | ------------------------------- |
| Lidl       | `lidl.ts`             | TODO (Phase 1)                  |
| Kaufland   | `kaufland.ts`         | TODO (Phase 1)                  |
| Carrefour  | `carrefour.ts`        | TODO (Phase 1)                  |
| Mega Image | `mega_image.ts`       | TODO (Phase 1)                  |
| Penny      | `penny.ts`            | TODO (Phase 1)                  |
| Auchan     | `auchan.ts`           | TODO (Phase 1)                  |

Until these are implemented, prices come from `seed/data/products.ts`
multiplied by chain-level coefficients (see `CHAIN_PRICE_MULTIPLIER`).
