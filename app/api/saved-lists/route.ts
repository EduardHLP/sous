import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createServerSupabaseClient } from '@/lib/db/server';
import { ingredientSchema } from '@/lib/ai/schemas';
import { clientKey, rateLimit } from '@/lib/ratelimit';

export const runtime = 'nodejs';

const bodySchema = z.object({
  recipe_id: z.string().uuid().nullable().optional(),
  recipe_name: z.string().min(1).max(200),
  ingredients: z.array(ingredientSchema).min(1).max(40),
  notes: z.string().max(500).nullable().optional(),
});

export async function GET(request: Request) {
  const rl = rateLimit(`saved:${clientKey(request)}`, {
    capacity: 30,
    refillPerSec: 1,
  });
  if (!rl.ok) return NextResponse.json({ error: 'rate_limited' }, { status: 429 });

  const supabase = createServerSupabaseClient();
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return NextResponse.json({ items: [] });
  const { data, error } = await supabase
    .from('saved_lists')
    .select('*')
    .eq('user_id', u.user.id)
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ items: data ?? [] });
}

export async function POST(request: Request) {
  const rl = rateLimit(`saved-post:${clientKey(request)}`, {
    capacity: 10,
    refillPerSec: 1 / 3,
  });
  if (!rl.ok) return NextResponse.json({ error: 'rate_limited' }, { status: 429 });

  const supabase = createServerSupabaseClient();
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'bad_json' }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'invalid_input', details: parsed.error.flatten() },
      { status: 422 },
    );
  }
  const { error, data } = await supabase
    .from('saved_lists')
    .insert({
      user_id: u.user.id,
      recipe_id: parsed.data.recipe_id ?? null,
      recipe_name: parsed.data.recipe_name,
      ingredients: parsed.data.ingredients,
      notes: parsed.data.notes ?? null,
    })
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ item: data });
}
