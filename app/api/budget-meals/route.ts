import { NextResponse } from 'next/server';
import { generateBudgetMeals } from '@/lib/ai/parseRecipe';
import { budgetRequestSchema } from '@/lib/ai/schemas';
import { clientKey, rateLimit } from '@/lib/ratelimit';

export const runtime = 'nodejs';
export const maxDuration = 60;

/**
 * Tries to pull (budget_ron, days, servings) from free-text if the user
 * didn't provide them explicitly.
 *
 * Pattern examples:
 *   "am 150 lei pentru 4 zile / 3 persoane"
 *   "100 lei, 3 zile, 2 oameni"
 *   "buget 80 lei, weekend, 2"
 */
function inferMeta(text: string) {
  const lower = text.toLowerCase();
  const num = (re: RegExp): number | undefined => {
    const m = lower.match(re);
    return m && m[1] ? Number(m[1]) : undefined;
  };
  return {
    budget_ron: num(/(\d+)\s*(?:ron|lei)/),
    days: num(/(\d+)\s*zile?/),
    servings: num(/(\d+)\s*(?:persoane?|oameni|porții|portii)/),
  };
}

export async function POST(request: Request) {
  const rl = rateLimit(`budget:${clientKey(request)}`, {
    capacity: 6,
    refillPerSec: 1 / 10, // ~6 / minute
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
  const parsed = budgetRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'invalid_input', details: parsed.error.flatten() },
      { status: 422 },
    );
  }
  const guessed = inferMeta(parsed.data.text);
  const meta = {
    budget_ron: parsed.data.budget_ron ?? guessed.budget_ron ?? 100,
    days: parsed.data.days ?? guessed.days ?? 3,
    servings: parsed.data.servings ?? guessed.servings ?? 2,
  };

  try {
    const result = await generateBudgetMeals(parsed.data.text, meta);
    return NextResponse.json(result);
  } catch (e) {
    console.error('[api/budget-meals]', e);
    return NextResponse.json(
      {
        error: 'generation_failed',
        message:
          e instanceof Error ? e.message : 'Nu am putut genera planul.',
      },
      { status: 502 },
    );
  }
}
