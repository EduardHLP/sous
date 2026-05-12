import { NextResponse } from 'next/server';
import { recommendationRequestSchema } from '@/lib/ai/schemas';
import { buildRecommendation } from '@/lib/recommendation/recommend';
import { clientKey, rateLimit } from '@/lib/ratelimit';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(request: Request) {
  const rl = rateLimit(`reco:${clientKey(request)}`, {
    capacity: 20,
    refillPerSec: 1,
  });
  if (!rl.ok) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'bad_json' }, { status: 400 });
  }

  const parsed = recommendationRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'invalid_input', details: parsed.error.flatten() },
      { status: 422 },
    );
  }

  try {
    const result = await buildRecommendation(parsed.data);
    return NextResponse.json(result);
  } catch (e) {
    console.error('[api/recommendation]', e);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}
