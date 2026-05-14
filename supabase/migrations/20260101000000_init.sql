-- Sous — initial schema
-- Run via Supabase CLI: `supabase db push`, or paste into the SQL editor.

create extension if not exists "pgcrypto";
create extension if not exists "pg_trgm";

-- =============================================================
-- Enums
-- =============================================================
do $$ begin
  create type chain as enum (
    'lidl','kaufland','carrefour','mega_image','penny','auchan'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type product_tier as enum ('private_label','mainstream','premium');
exception when duplicate_object then null; end $$;

do $$ begin
  create type product_category as enum (
    'dairy','meat','fish','produce','bakery','pantry',
    'spices','frozen','beverages','snacks','other'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type price_source as enum ('seed','scraper','user','partner');
exception when duplicate_object then null; end $$;

-- =============================================================
-- stores
-- =============================================================
create table if not exists public.stores (
  id          uuid primary key default gen_random_uuid(),
  chain       chain not null,
  name        text not null,
  address     text not null,
  lat         double precision not null check (lat between -90 and 90),
  lng         double precision not null check (lng between -180 and 180),
  hours       text,
  created_at  timestamptz not null default now()
);
create index if not exists stores_chain_idx on public.stores (chain);
create index if not exists stores_latlng_idx on public.stores (lat, lng);

-- =============================================================
-- products
-- =============================================================
create table if not exists public.products (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  brand         text,
  category      product_category not null,
  tier          product_tier not null default 'mainstream',
  unit          text not null default 'buc',
  unit_size     numeric not null default 1,
  attributes    jsonb not null default '{}'::jsonb,
  search_terms  text[] not null default '{}',
  -- Tsvector built from name + brand + search_terms, used for FTS.
  -- Maintained via trigger (array_to_string is not immutable, so we can't use a generated column).
  search_text   tsvector,
  created_at    timestamptz not null default now()
);
create index if not exists products_search_text_idx on public.products using gin (search_text);
create index if not exists products_name_trgm_idx on public.products using gin (name gin_trgm_ops);
create index if not exists products_category_idx on public.products (category);

create or replace function public.products_search_text_refresh() returns trigger
language plpgsql as $$
begin
  new.search_text :=
    setweight(to_tsvector('simple', coalesce(new.name,'')), 'A') ||
    setweight(to_tsvector('simple', coalesce(new.brand,'')), 'B') ||
    setweight(to_tsvector('simple', array_to_string(coalesce(new.search_terms,'{}'::text[]), ' ')), 'C');
  return new;
end $$;

drop trigger if exists products_search_text_refresh on public.products;
create trigger products_search_text_refresh
  before insert or update of name, brand, search_terms on public.products
  for each row execute function public.products_search_text_refresh();

-- =============================================================
-- prices
-- =============================================================
create table if not exists public.prices (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products(id) on delete cascade,
  store_id    uuid not null references public.stores(id) on delete cascade,
  chain       chain not null,
  price_ron   numeric(10,2) not null check (price_ron >= 0),
  currency    text not null default 'RON',
  source      price_source not null default 'seed',
  source_url  text,
  checked_at  timestamptz not null default now(),
  unique (product_id, store_id)
);
create index if not exists prices_store_idx on public.prices (store_id);
create index if not exists prices_product_idx on public.prices (product_id);
create index if not exists prices_chain_idx on public.prices (chain);

-- =============================================================
-- recipes
-- =============================================================
create table if not exists public.recipes (
  id                            uuid primary key default gen_random_uuid(),
  slug                          text not null unique,
  name                          text not null,
  servings                      int not null default 4,
  estimated_prep_time_minutes   int not null default 30,
  ingredients                   jsonb not null default '[]'::jsonb,
  steps                         jsonb,
  tags                          text[] not null default '{}',
  created_at                    timestamptz not null default now()
);
create index if not exists recipes_tags_idx on public.recipes using gin (tags);

-- =============================================================
-- saved_lists (user-scoped, RLS protected)
-- =============================================================
create table if not exists public.saved_lists (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  recipe_id    uuid references public.recipes(id) on delete set null,
  recipe_name  text not null,
  ingredients  jsonb not null default '[]'::jsonb,
  notes        text,
  created_at   timestamptz not null default now()
);
create index if not exists saved_lists_user_idx on public.saved_lists (user_id, created_at desc);

-- =============================================================
-- reviews (user-submitted product ratings)
-- =============================================================
create table if not exists public.reviews (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  product_id  uuid not null references public.products(id) on delete cascade,
  store_id    uuid references public.stores(id) on delete set null,
  rating      int not null check (rating between 1 and 5),
  comment     text,
  created_at  timestamptz not null default now(),
  unique (user_id, product_id)
);
create index if not exists reviews_product_idx on public.reviews (product_id);

-- =============================================================
-- RLS
-- =============================================================
alter table public.stores       enable row level security;
alter table public.products     enable row level security;
alter table public.prices       enable row level security;
alter table public.recipes      enable row level security;
alter table public.saved_lists  enable row level security;
alter table public.reviews      enable row level security;

-- Catalog tables: world-readable.
drop policy if exists "stores_read" on public.stores;
create policy "stores_read" on public.stores for select using (true);

drop policy if exists "products_read" on public.products;
create policy "products_read" on public.products for select using (true);

drop policy if exists "prices_read" on public.prices;
create policy "prices_read" on public.prices for select using (true);

drop policy if exists "recipes_read" on public.recipes;
create policy "recipes_read" on public.recipes for select using (true);

-- saved_lists: owner-only CRUD.
drop policy if exists "saved_lists_select_own" on public.saved_lists;
create policy "saved_lists_select_own" on public.saved_lists
  for select using (auth.uid() = user_id);
drop policy if exists "saved_lists_insert_own" on public.saved_lists;
create policy "saved_lists_insert_own" on public.saved_lists
  for insert with check (auth.uid() = user_id);
drop policy if exists "saved_lists_update_own" on public.saved_lists;
create policy "saved_lists_update_own" on public.saved_lists
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "saved_lists_delete_own" on public.saved_lists;
create policy "saved_lists_delete_own" on public.saved_lists
  for delete using (auth.uid() = user_id);

-- reviews: world-readable, owner-only write.
drop policy if exists "reviews_select_all" on public.reviews;
create policy "reviews_select_all" on public.reviews for select using (true);
drop policy if exists "reviews_insert_own" on public.reviews;
create policy "reviews_insert_own" on public.reviews
  for insert with check (auth.uid() = user_id);
drop policy if exists "reviews_update_own" on public.reviews;
create policy "reviews_update_own" on public.reviews
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "reviews_delete_own" on public.reviews;
create policy "reviews_delete_own" on public.reviews
  for delete using (auth.uid() = user_id);

-- =============================================================
-- Helper view: aggregate avg rating per product
-- =============================================================
create or replace view public.product_rating_avg as
  select product_id, avg(rating)::numeric(3,2) as avg_rating, count(*) as n
  from public.reviews
  group by product_id;
