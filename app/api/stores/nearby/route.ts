import { NextResponse } from 'next/server';
import { createServiceRoleClient } from '@/lib/db/client';
import { nearbyStores } from '@/lib/geo/storeFilter';
import { clientKey, rateLimit } from '@/lib/ratelimit';
import type { Store } from '@/lib/db/types';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const rl = rateLimit(`nearby:${clientKey(request)}`, {
    capacity: 30,
    refillPerSec: 1,
  });
  if (!rl.ok) {
    return NextResponse.json(
      { error: 'rate_limited' },
      { status: 429, headers: { 'retry-after': String(Math.ceil(rl.retryAfterMs / 1000)) } },
    );
  }

  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get('lat'));
  const lng = Number(searchParams.get('lng'));
  const radius = Number(searchParams.get('radius') ?? '5');
  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    return NextResponse.json({ error: 'bad_origin' }, { status: 400 });
  }

  try {
    const supabase = createServiceRoleClient();
    const { data, error } = await supabase.from('stores').select('*');
    if (error) throw error;
    const result = nearbyStores({ lat, lng }, (data ?? []) as Store[], {
      radiusKm: radius,
      limit: 50,
    });
    return NextResponse.json({ stores: result });
  } catch (e) {
    console.error('[api/stores/nearby]', e);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}
