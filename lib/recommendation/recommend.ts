import type { ParsedIngredient } from '@/lib/ai/schemas';
import { createServiceRoleClient } from '@/lib/db/client';
import { nearbyStores } from '@/lib/geo/storeFilter';
import type { LatLng } from '@/lib/geo/distance';
import type { Price, Product, Store } from '@/lib/db/types';
import { matchIngredients } from './matching';
import {
  buildBundle,
  findBestSplit,
  rankStores,
  type RankedStore,
  type SplitRecommendation,
} from './score';

export interface RecommendationInput {
  ingredients: ParsedIngredient[];
  origin: LatLng;
  alpha: number;
  radius_km: number;
}

export interface RecommendationResult {
  top: RankedStore[];
  split: SplitRecommendation | null;
  alpha: number;
  matched_count: number;
  unmatched_ingredients: ParsedIngredient[];
}

export async function buildRecommendation(
  input: RecommendationInput,
): Promise<RecommendationResult> {
  const supabase = createServiceRoleClient();

  // 1. Fetch stores in radius.
  const { data: storesData } = await supabase.from('stores').select('*');
  const allStores = (storesData ?? []) as Store[];
  const near = nearbyStores(input.origin, allStores, {
    radiusKm: input.radius_km,
    limit: 30,
  });
  if (near.length === 0) {
    return {
      top: [],
      split: null,
      alpha: input.alpha,
      matched_count: 0,
      unmatched_ingredients: input.ingredients,
    };
  }

  // 2. Match each ingredient to a product (lexical / FTS).
  const matches = await matchIngredients(input.ingredients);
  const matchedProducts = matches.map((m) => m.product);
  const productIds = matchedProducts
    .filter((p): p is Product => p !== null)
    .map((p) => p.id);
  const storeIds = near.map((s) => s.id);

  // 3. Fetch all relevant prices in one go.
  let prices: Price[] = [];
  if (productIds.length > 0) {
    const { data: pricesData } = await supabase
      .from('prices')
      .select('*')
      .in('product_id', productIds)
      .in('store_id', storeIds);
    prices = (pricesData ?? []) as Price[];
  }

  const pricesByStore = new Map<string, Map<string, Price>>();
  for (const p of prices) {
    if (!pricesByStore.has(p.store_id)) {
      pricesByStore.set(p.store_id, new Map());
    }
    const inner = pricesByStore.get(p.store_id)!;
    const existing = inner.get(p.product_id);
    if (!existing || p.price_ron < existing.price_ron) {
      inner.set(p.product_id, p);
    }
  }

  // 4. Build per-store bundles.
  const bundles = near.map((store) =>
    buildBundle({
      ingredients: input.ingredients,
      store,
      pricesByProduct: pricesByStore.get(store.id) ?? new Map(),
      matchedProducts,
    }),
  );

  // 5. Rank and find split.
  const ranked = rankStores(bundles, { alpha: input.alpha });
  const top = ranked.slice(0, 3);
  const split = findBestSplit(input.ingredients, ranked, 4);

  const unmatched = input.ingredients.filter((_, i) => !matchedProducts[i]);

  return {
    top,
    split,
    alpha: input.alpha,
    matched_count: input.ingredients.length - unmatched.length,
    unmatched_ingredients: unmatched,
  };
}
