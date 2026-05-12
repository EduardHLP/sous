// Application-level types mirroring the Supabase schema in /supabase/migrations.
// Kept hand-written for clarity; regenerate with `supabase gen types` once linked.

export type Chain =
  | 'lidl'
  | 'kaufland'
  | 'carrefour'
  | 'mega_image'
  | 'penny'
  | 'auchan';

export const CHAIN_LABELS: Record<Chain, string> = {
  lidl: 'Lidl',
  kaufland: 'Kaufland',
  carrefour: 'Carrefour',
  mega_image: 'Mega Image',
  penny: 'Penny',
  auchan: 'Auchan',
};

export const CHAIN_DOMAINS: Record<Chain, string> = {
  lidl: 'lidl.ro',
  kaufland: 'kaufland.ro',
  carrefour: 'carrefour.ro',
  mega_image: 'mega-image.ro',
  penny: 'penny.ro',
  auchan: 'auchan.ro',
};

export type ProductTier = 'private_label' | 'mainstream' | 'premium';

export type ProductCategory =
  | 'dairy'
  | 'meat'
  | 'fish'
  | 'produce'
  | 'bakery'
  | 'pantry'
  | 'spices'
  | 'frozen'
  | 'beverages'
  | 'snacks'
  | 'other';

export interface Store {
  id: string;
  chain: Chain;
  name: string;
  address: string;
  lat: number;
  lng: number;
  hours: string | null;
  created_at: string;
}

export interface StoreWithDistance extends Store {
  distance_km: number;
}

export interface Product {
  id: string;
  name: string;
  brand: string | null;
  category: ProductCategory;
  tier: ProductTier;
  unit: string; // kg, l, buc, g, ml
  unit_size: number; // numeric size in the unit
  attributes: { bio?: boolean; local?: boolean; organic?: boolean };
  search_terms: string[];
  created_at: string;
}

export interface Price {
  id: string;
  product_id: string;
  store_id: string;
  chain: Chain;
  price_ron: number;
  currency: string;
  source: 'seed' | 'scraper' | 'user' | 'partner';
  source_url: string | null;
  checked_at: string;
}

export interface RecipeIngredient {
  name: string;
  quantity: number;
  unit: string;
  category: ProductCategory;
  optional: boolean;
}

export interface Recipe {
  id: string;
  slug: string;
  name: string;
  servings: number;
  estimated_prep_time_minutes: number;
  ingredients: RecipeIngredient[];
  steps: string[] | null;
  tags: string[];
  created_at: string;
}

export interface SavedList {
  id: string;
  user_id: string;
  recipe_id: string | null;
  recipe_name: string;
  ingredients: RecipeIngredient[];
  notes: string | null;
  created_at: string;
}

export interface Review {
  id: string;
  user_id: string;
  product_id: string;
  store_id: string | null;
  rating: number; // 1-5
  comment: string | null;
  created_at: string;
}
