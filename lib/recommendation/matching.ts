import type { ParsedIngredient } from '@/lib/ai/schemas';
import { createServiceRoleClient } from '@/lib/db/client';
import type { Product, ProductCategory } from '@/lib/db/types';

export interface IngredientMatch {
  ingredient: ParsedIngredient;
  product: Product | null;
  confidence: number; // 0..1
}

/**
 * Cheap, deterministic matcher: full-text search on Postgres + lightweight
 * lexical scoring. Falls back to category-only candidates so we always have
 * something to rank in the recommendation step.
 */
export async function matchIngredients(
  ingredients: ParsedIngredient[],
): Promise<IngredientMatch[]> {
  const supabase = createServiceRoleClient();
  const results: IngredientMatch[] = [];

  for (const ing of ingredients) {
    const term = ing.name.toLowerCase().trim();
    const tsQuery = term
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => `${w}:*`)
      .join(' & ');

    let candidates: Product[] = [];
    if (tsQuery.length > 0) {
      const { data } = await supabase
        .from('products')
        .select('*')
        .textSearch('search_text', tsQuery, { type: 'websearch' })
        .limit(10);
      candidates = (data ?? []) as Product[];
    }

    if (candidates.length === 0) {
      // Fallback: category match (still better than nothing for ranking).
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('category', ing.category)
        .limit(10);
      candidates = (data ?? []) as Product[];
    }

    if (candidates.length === 0) {
      results.push({ ingredient: ing, product: null, confidence: 0 });
      continue;
    }

    const best = pickBestCandidate(term, ing.category, candidates);
    results.push(best);
  }

  return results;
}

function pickBestCandidate(
  term: string,
  category: ProductCategory,
  candidates: Product[],
): IngredientMatch {
  let bestScore = -Infinity;
  let best: Product | null = null;

  for (const c of candidates) {
    let score = 0;
    const name = c.name.toLowerCase();
    if (name === term) score += 5;
    if (name.includes(term)) score += 3;
    for (const word of term.split(/\s+/)) {
      if (word.length > 2 && name.includes(word)) score += 1;
    }
    for (const s of c.search_terms ?? []) {
      if (term.includes(s.toLowerCase())) score += 2;
    }
    if (c.category === category) score += 1;
    if (score > bestScore) {
      bestScore = score;
      best = c;
    }
  }

  // Normalize: anything > 3 we consider high confidence.
  const confidence = Math.min(1, Math.max(0, bestScore / 6));
  return {
    ingredient: { name: term, quantity: 0, unit: '', category, optional: false },
    product: best,
    confidence,
  };
}
