import 'dotenv/config';
import { createServiceRoleClient } from '../lib/db/client';
import type { Chain, Store } from '../lib/db/types';
import {
  CHAIN_PRICE_MULTIPLIER,
  SEED_PRODUCTS,
  type SeedProduct,
} from './data/products';

const CHAINS: Chain[] = [
  'lidl',
  'kaufland',
  'carrefour',
  'mega_image',
  'penny',
  'auchan',
];

/**
 * Slight deterministic jitter per (chain, product) so prices aren't
 * identical across all stores of a chain — feels more realistic and
 * exercises the recommendation algorithm.
 */
function jitter(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) | 0;
  }
  const norm = ((h >>> 0) % 1000) / 1000; // 0..1
  return 0.95 + norm * 0.10; // ±5%
}

function chainPrice(base: number, chain: Chain, productName: string): number {
  const m = CHAIN_PRICE_MULTIPLIER[chain];
  const j = jitter(`${chain}|${productName}`);
  const price = base * m * j;
  return Math.round(price * 100) / 100;
}

export async function seedProducts() {
  const supabase = createServiceRoleClient();
  console.log(`> Seeding ${SEED_PRODUCTS.length} products ...`);

  // Wipe prior catalog (cascade clears prices via FK).
  await supabase.from('prices').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('products').delete().neq('id', '00000000-0000-0000-0000-000000000000');

  // Insert products.
  const productRows = SEED_PRODUCTS.map((p: SeedProduct) => ({
    name: p.name,
    brand: p.brand,
    category: p.category,
    tier: p.tier,
    unit: p.unit,
    unit_size: p.unit_size,
    attributes: p.attributes ?? {},
    search_terms: p.search_terms ?? [],
  }));

  const inserted: { id: string; name: string }[] = [];
  for (let i = 0; i < productRows.length; i += 50) {
    const batch = productRows.slice(i, i + 50);
    const { data, error } = await supabase
      .from('products')
      .insert(batch)
      .select('id, name');
    if (error) throw error;
    inserted.push(...(data ?? []));
  }
  console.log(`✓ Inserted ${inserted.length} products.`);

  // Pull all stores so we know where to insert prices.
  const { data: storesData, error: storesErr } = await supabase
    .from('stores')
    .select('*');
  if (storesErr) throw storesErr;
  const stores = (storesData ?? []) as Store[];
  if (stores.length === 0) {
    console.log('! No stores found — run seedStores first.');
    return;
  }

  // For each (product, chain) compute a chain-level price, then write a
  // price row per store of that chain (small jitter applied per store too).
  const productIdByName = new Map<string, string>(
    inserted.map((r) => [r.name, r.id]),
  );

  const priceRows: Array<{
    product_id: string;
    store_id: string;
    chain: Chain;
    price_ron: number;
    source: 'seed';
    checked_at: string;
  }> = [];
  const now = new Date().toISOString();

  for (const p of SEED_PRODUCTS) {
    const product_id = productIdByName.get(p.name);
    if (!product_id) continue;
    for (const chain of CHAINS) {
      const chainBase = chainPrice(p.base_price_ron, chain, p.name);
      const chainStores = stores.filter((s) => s.chain === chain);
      for (const store of chainStores) {
        const storeJ = jitter(`${store.id}|${p.name}`);
        const storePrice =
          Math.round(chainBase * (0.98 + (storeJ - 0.95) * 0.4) * 100) / 100;
        priceRows.push({
          product_id,
          store_id: store.id,
          chain,
          price_ron: storePrice,
          source: 'seed',
          checked_at: now,
        });
      }
    }
  }

  for (let i = 0; i < priceRows.length; i += 200) {
    const batch = priceRows.slice(i, i + 200);
    const { error } = await supabase.from('prices').insert(batch);
    if (error) throw error;
  }
  console.log(`✓ Inserted ${priceRows.length} prices.`);
}

if (require.main === module) {
  seedProducts().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
