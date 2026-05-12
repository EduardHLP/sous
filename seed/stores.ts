import 'dotenv/config';
import { createServiceRoleClient } from '../lib/db/client';
import { SEED_STORES } from './data/stores';

export async function seedStores() {
  const supabase = createServiceRoleClient();
  console.log(`> Seeding ${SEED_STORES.length} stores ...`);

  // Idempotent: clear-then-insert keyed by (chain, address).
  // We use a simple upsert on a unique (chain, address) constraint at the
  // app layer: delete rows that match this seed batch, then insert.
  // For MVP we just truncate and reinsert.
  await supabase.from('stores').delete().neq('id', '00000000-0000-0000-0000-000000000000');

  const rows = SEED_STORES.map((s) => ({
    chain: s.chain,
    name: s.name,
    address: s.address,
    lat: s.lat,
    lng: s.lng,
    hours: s.hours ?? null,
  }));

  // Chunked insert (Supabase has a payload limit).
  for (let i = 0; i < rows.length; i += 50) {
    const batch = rows.slice(i, i + 50);
    const { error } = await supabase.from('stores').insert(batch);
    if (error) throw error;
  }
  console.log(`✓ Inserted ${rows.length} stores.`);
}

if (require.main === module) {
  seedStores().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
