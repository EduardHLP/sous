import { NextResponse } from 'next/server';
import { parseRecipeFromText } from '@/lib/ai/parseRecipe';
import { recipeRequestSchema } from '@/lib/ai/schemas';
import { clientKey, rateLimit } from '@/lib/ratelimit';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(request: Request) {
  const rl = rateLimit(`recipe:${clientKey(request)}`, {
    capacity: 10,
    refillPerSec: 1 / 6, // ~10 / minute
  });
  if (!rl.ok) {
    return NextResponse.json(
      { error: 'rate_limited' },
      { status: 429, headers: { 'retry-after': String(Math.ceil(rl.retryAfterMs / 1000)) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'bad_json' }, { status: 400 });
  }

  const parsed = recipeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'invalid_input', details: parsed.error.flatten() },
      { status: 422 },
    );
  }

  try {
    const recipe = await parseRecipeFromText(parsed.data.text, parsed.data.chips);
    return NextResponse.json({ recipe });
  } catch (e) {
    console.error('[api/recipe]', e);
    return NextResponse.json(
      {
        error: 'parse_failed',
        message:
          e instanceof Error ? e.message : 'Nu am putut interpreta rețeta.',
      },
      { status: 502 },
    );
  }
}
