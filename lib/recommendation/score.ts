import type { ParsedIngredient } from '@/lib/ai/schemas';
import type {
  Chain,
  Price,
  Product,
  Store,
  StoreWithDistance,
} from '@/lib/db/types';

export interface PriceWithProduct extends Price {
  product: Product;
}

export interface StoreShoppingBundle {
  store: StoreWithDistance;
  /** Best price found in this store for each ingredient (when available). */
  items: Array<{
    ingredient: ParsedIngredient;
    product: Product | null;
    price_ron: number | null;
    quality_points: number; // raw quality contribution
    source_url: string | null;
    checked_at: string | null;
  }>;
  total_cost_ron: number;
  covered_count: number;
  missing_count: number;
  avg_quality: number; // 0..5-ish
}

export interface RankedStore extends StoreShoppingBundle {
  /** 0..1, higher is cheaper. */
  cost_score: number;
  /** 0..1, higher is better quality. */
  quality_score: number;
  /** alpha · cost + (1-alpha) · quality. */
  final_score: number;
}

export interface SplitRecommendation {
  store_a: RankedStore;
  store_b: RankedStore;
  /** Ingredient→which store assignment minimizing total cost. */
  assignment: Array<{
    ingredient: ParsedIngredient;
    store_id: string;
    chain: Chain;
    price_ron: number;
    product_name: string;
  }>;
  total_cost_ron: number;
  baseline_single_store_cost_ron: number;
  savings_ron: number;
  quality_delta: number; // (split - cheapest) / cheapest, in percentage units
}

const TIER_POINTS = { private_label: 1, mainstream: 2, premium: 3 } as const;

function qualityPointsFor(p: Product, rating: number | null): number {
  let pts = TIER_POINTS[p.tier] ?? 2;
  if (p.attributes?.bio) pts += 1;
  if (p.attributes?.local) pts += 0.5;
  if (p.attributes?.organic) pts += 0.5;
  if (typeof rating === 'number') pts += (rating - 3) * 0.4; // pull rating ±0.8
  return pts;
}

export interface BuildBundleInput {
  ingredients: ParsedIngredient[];
  store: StoreWithDistance;
  /** All prices for this store keyed by product_id. */
  pricesByProduct: Map<string, Price>;
  /** Matched product per ingredient (in same order). null = no match found. */
  matchedProducts: Array<Product | null>;
  /** Avg rating per product_id (optional). */
  ratingByProduct?: Map<string, number>;
}

export function buildBundle(input: BuildBundleInput): StoreShoppingBundle {
  const { ingredients, store, pricesByProduct, matchedProducts } = input;
  const ratings = input.ratingByProduct ?? new Map<string, number>();
  let total = 0;
  let qSum = 0;
  let qCount = 0;
  let covered = 0;

  const items: StoreShoppingBundle['items'] = ingredients.map((ing, i) => {
    const product = matchedProducts[i] ?? null;
    if (!product) {
      return {
        ingredient: ing,
        product: null,
        price_ron: null,
        quality_points: 0,
        source_url: null,
        checked_at: null,
      };
    }
    const price = pricesByProduct.get(product.id);
    if (!price) {
      return {
        ingredient: ing,
        product,
        price_ron: null,
        quality_points: 0,
        source_url: null,
        checked_at: null,
      };
    }
    const rating = ratings.get(product.id) ?? null;
    const qp = qualityPointsFor(product, rating);
    total += price.price_ron;
    qSum += qp;
    qCount += 1;
    covered += 1;
    return {
      ingredient: ing,
      product,
      price_ron: price.price_ron,
      quality_points: qp,
      source_url: price.source_url,
      checked_at: price.checked_at,
    };
  });

  return {
    store,
    items,
    total_cost_ron: total,
    covered_count: covered,
    missing_count: ingredients.length - covered,
    avg_quality: qCount > 0 ? qSum / qCount : 0,
  };
}

export interface RankOptions {
  alpha: number; // 0 → pure quality, 1 → pure cost
}

export function rankStores(
  bundles: StoreShoppingBundle[],
  opts: RankOptions,
): RankedStore[] {
  const valid = bundles.filter((b) => b.covered_count > 0);
  if (valid.length === 0) {
    return bundles.map((b) => ({
      ...b,
      cost_score: 0,
      quality_score: 0,
      final_score: 0,
    }));
  }

  // For cost: invert because cheaper is better. Penalize missing items by
  // imputing the worst (most expensive) item cost in lieu of a real value.
  const worstCovered = Math.max(...valid.map((b) => b.total_cost_ron));
  const adjusted = valid.map((b) => {
    const missingPenalty = b.missing_count * (worstCovered / Math.max(1, b.covered_count));
    return { bundle: b, adjusted_total: b.total_cost_ron + missingPenalty };
  });
  const minCost = Math.min(...adjusted.map((a) => a.adjusted_total));
  const maxCost = Math.max(...adjusted.map((a) => a.adjusted_total));
  const minQ = Math.min(...valid.map((b) => b.avg_quality));
  const maxQ = Math.max(...valid.map((b) => b.avg_quality));

  return adjusted
    .map(({ bundle, adjusted_total }) => {
      const cost_score =
        maxCost === minCost
          ? 1
          : 1 - (adjusted_total - minCost) / (maxCost - minCost);
      const quality_score =
        maxQ === minQ
          ? 1
          : (bundle.avg_quality - minQ) / (maxQ - minQ);
      const final_score =
        opts.alpha * cost_score + (1 - opts.alpha) * quality_score;
      return { ...bundle, cost_score, quality_score, final_score };
    })
    .sort((a, b) => b.final_score - a.final_score);
}

/**
 * Greedy split: for every pair of top-N stores, assign each ingredient to
 * whichever has the lower price. Return the best pair by total cost (ties
 * broken by combined quality).
 */
export function findBestSplit(
  ingredients: ParsedIngredient[],
  ranked: RankedStore[],
  topN = 4,
): SplitRecommendation | null {
  if (ranked.length < 2) return null;
  const pool = ranked.slice(0, topN);
  let best: SplitRecommendation | null = null;

  for (let i = 0; i < pool.length; i++) {
    for (let j = i + 1; j < pool.length; j++) {
      const a = pool[i]!;
      const b = pool[j]!;
      let total = 0;
      let qualityA = 0;
      let qualityB = 0;
      let countA = 0;
      let countB = 0;
      const assignment: SplitRecommendation['assignment'] = [];
      let viable = true;

      for (let k = 0; k < ingredients.length; k++) {
        const ing = ingredients[k]!;
        const itemA = a.items[k];
        const itemB = b.items[k];
        const priceA = itemA?.price_ron ?? null;
        const priceB = itemB?.price_ron ?? null;
        if (priceA === null && priceB === null) {
          if (!ing.optional) {
            viable = false;
            break;
          }
          continue;
        }
        const useA =
          priceA !== null && (priceB === null || priceA <= priceB);
        const chosen = useA ? itemA! : itemB!;
        const store = useA ? a.store : b.store;
        total += chosen.price_ron!;
        if (useA) {
          qualityA += chosen.quality_points;
          countA += 1;
        } else {
          qualityB += chosen.quality_points;
          countB += 1;
        }
        assignment.push({
          ingredient: ing,
          store_id: store.id,
          chain: store.chain,
          price_ron: chosen.price_ron!,
          product_name: chosen.product?.name ?? ing.name,
        });
      }

      if (!viable) continue;

      const baseline = Math.min(a.total_cost_ron, b.total_cost_ron);
      const cheaperBundleQuality =
        a.total_cost_ron <= b.total_cost_ron ? a.avg_quality : b.avg_quality;
      const splitAvgQuality =
        (qualityA + qualityB) / Math.max(1, countA + countB);
      const qDelta =
        cheaperBundleQuality > 0
          ? (splitAvgQuality - cheaperBundleQuality) / cheaperBundleQuality
          : 0;

      const candidate: SplitRecommendation = {
        store_a: a,
        store_b: b,
        assignment,
        total_cost_ron: total,
        baseline_single_store_cost_ron: baseline,
        savings_ron: baseline - total,
        quality_delta: qDelta,
      };

      if (!best || candidate.total_cost_ron < best.total_cost_ron) {
        best = candidate;
      }
    }
  }

  // Only return a split if it actually saves money.
  if (best && best.savings_ron > 0) return best;
  return null;
}
