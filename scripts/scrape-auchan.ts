import { config } from 'dotenv';
config({ path: '.env.local' });
config();

import { createServiceRoleClient } from '../lib/db/client';
import { searchAuchanProducts } from '../lib/scrapers/auchan/client';
import { bestMatch, type SeedRef } from '../lib/scrapers/auchan/match';

interface ProductRow {
  id: string;
  name: string;
  brand: string | null;
  unit: string;
  unit_size: number;
}

interface StoreRow {
  id: string;
}

interface PriceUpsert {
  product_id: string;
  store_id: string;
  chain: 'auchan';
  price_ron: number;
  source: 'scraper';
  source_url: string;
  checked_at: string;
}

async function main() {
  const supabase = createServiceRoleClient();
  const startedAt = Date.now();

  // 1. Load Auchan stores and seed products.
  const { data: stores, error: storesErr } = await supabase
    .from('stores')
    .select('id')
    .eq('chain', 'auchan')
    .returns<StoreRow[]>();
  if (storesErr) throw storesErr;
  if (!stores || stores.length === 0) {
    throw new Error('No Auchan stores in DB — run npm run seed first.');
  }

  const { data: products, error: productsErr } = await supabase
    .from('products')
    .select('id, name, brand, unit, unit_size')
    .returns<ProductRow[]>();
  if (productsErr) throw productsErr;
  if (!products || products.length === 0) {
    throw new Error('No products in DB — run npm run seed first.');
  }

  console.log(
    `--- scrape:auchan --- ${products.length} seed products × ${stores.length} stores`,
  );

  // 2. For each product, query Auchan, match, accumulate writes.
  const upserts: PriceUpsert[] = [];
  let matched = 0;
  let skipped = 0;
  const failedQueries: string[] = [];

  // Limit concurrency to one to stay polite (the politeFetch rate limiter
  // already serializes per host, but no parallel useless work).
  for (const p of products) {
    const seedRef: SeedRef = {
      name: p.name,
      brand: p.brand,
      unit: p.unit,
      unit_size: p.unit_size,
    };
    // Search query: prefer "<name> <brand>" with brand if present, else name.
    const query = p.brand ? `${p.name} ${p.brand}` : p.name;
    let candidates;
    try {
      candidates = await searchAuchanProducts(query, 5);
    } catch (e) {
      failedQueries.push(`${query} → ${(e as Error).message}`);
      continue;
    }
    const match = bestMatch(seedRef, candidates);
    if (!match) {
      skipped++;
      console.log(`  ✗ ${p.name} — no good match (got ${candidates.length} cand)`);
      continue;
    }
    // Skip 0-RON results — these are typically weight-priced items (per-kg)
    // where the listing has no unit price, not actually free.
    if (match.candidate.price_ron <= 0) {
      skipped++;
      console.log(`  ✗ ${p.name} — match found but price is 0 (weight-priced)`);
      continue;
    }
    matched++;
    console.log(
      `  ✓ ${p.name}  →  ${match.candidate.name}  @ ${match.candidate.price_ron} RON  [${match.score.toFixed(2)}]`,
    );
    const checkedAt = new Date().toISOString();
    for (const s of stores) {
      upserts.push({
        product_id: p.id,
        store_id: s.id,
        chain: 'auchan',
        price_ron: match.candidate.price_ron,
        source: 'scraper',
        source_url: match.candidate.url,
        checked_at: checkedAt,
      });
    }
  }

  // 3. Write to DB in chunks (Supabase has payload limits).
  console.log(`\nUpserting ${upserts.length} price rows ...`);
  let written = 0;
  for (let i = 0; i < upserts.length; i += 200) {
    const chunk = upserts.slice(i, i + 200);
    const { error } = await supabase
      .from('prices')
      .upsert(chunk, { onConflict: 'product_id,store_id' });
    if (error) throw error;
    written += chunk.length;
  }

  // 4. Summary.
  const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
  console.log(`\n--- done in ${elapsedSec}s ---`);
  console.log(`  matched : ${matched}`);
  console.log(`  skipped : ${skipped}`);
  console.log(`  written : ${written} price rows`);
  if (failedQueries.length > 0) {
    console.log(`  errors  : ${failedQueries.length}`);
    failedQueries.slice(0, 5).forEach((q) => console.log(`    - ${q}`));
  }
}

main().catch((err) => {
  console.error('[scrape-auchan] fatal:', err);
  process.exit(1);
});
