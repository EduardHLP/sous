'use client';

import { useEffect, useMemo, useState } from 'react';
import { Header } from '@/components/Header';
import { GeoPrompt } from '@/components/GeoPrompt';
import { RecipeInput } from '@/components/RecipeInput';
import { StoreList } from '@/components/StoreList';
import { StoreMap } from '@/components/StoreMap';
import { IngredientList } from '@/components/IngredientList';
import { AlphaSlider } from '@/components/AlphaSlider';
import { RecommendationView } from '@/components/RecommendationView';
import { SaveListButton } from '@/components/SaveListButton';
import { PriceDisclaimer } from '@/components/PriceDisclaimer';
import type { ParsedRecipe } from '@/lib/ai/schemas';
import type { StoreWithDistance } from '@/lib/db/types';
import type {
  RankedStore,
  SplitRecommendation,
} from '@/lib/recommendation/score';
import { BUCHAREST_CENTER, type LatLng } from '@/lib/geo/distance';

interface NearbyResponse {
  stores: StoreWithDistance[];
}

interface RecommendationResponse {
  top: RankedStore[];
  split: SplitRecommendation | null;
  matched_count: number;
  unmatched_ingredients: ParsedRecipe['ingredients'];
}

export default function HomePage() {
  const [origin, setOrigin] = useState<LatLng | null>(null);
  const [locSource, setLocSource] = useState<'gps' | 'manual' | 'fallback' | null>(
    null,
  );
  const [stores, setStores] = useState<StoreWithDistance[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);

  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [recipe, setRecipe] = useState<ParsedRecipe | null>(null);

  const [recommending, setRecommending] = useState(false);
  const [recommendation, setRecommendation] =
    useState<RecommendationResponse | null>(null);
  const [alpha, setAlpha] = useState(0.5);

  // Fetch nearby stores whenever origin changes.
  useEffect(() => {
    if (!origin) return;
    let cancelled = false;
    (async () => {
      const res = await fetch(
        `/api/stores/nearby?lat=${origin.lat}&lng=${origin.lng}&radius=5`,
      );
      if (!res.ok) return;
      const data = (await res.json()) as NearbyResponse;
      if (!cancelled) setStores(data.stores);
    })();
    return () => {
      cancelled = true;
    };
  }, [origin?.lat, origin?.lng]);

  const handleParse = async (text: string, chips: string[]) => {
    setParsing(true);
    setParseError(null);
    setRecommendation(null);
    try {
      const res = await fetch('/api/recipe', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text, chips }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error ?? `HTTP ${res.status}`);
      }
      const data = (await res.json()) as { recipe: ParsedRecipe };
      setRecipe(data.recipe);
    } catch (e) {
      setParseError(e instanceof Error ? e.message : 'Eroare necunoscută');
    } finally {
      setParsing(false);
    }
  };

  // Recompute recommendation whenever recipe / alpha / origin change.
  useEffect(() => {
    if (!recipe || !origin) return;
    let cancelled = false;
    setRecommending(true);
    (async () => {
      try {
        const res = await fetch('/api/recommendation', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            ingredients: recipe.ingredients,
            origin,
            alpha,
            radius_km: 5,
          }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as RecommendationResponse;
        if (!cancelled) setRecommendation(data);
      } catch {
        if (!cancelled) setRecommendation(null);
      } finally {
        if (!cancelled) setRecommending(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [recipe, alpha, origin?.lat, origin?.lng]);

  const mapOrigin = origin ?? BUCHAREST_CENTER;
  const visibleStores = useMemo(() => stores.slice(0, 12), [stores]);

  return (
    <>
      <Header />
      <main className="space-y-5 p-4">
        <section>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Ce gătești azi?
          </h1>
          <p className="mt-1 text-sm text-white/60">
            Scrie o rețetă sau o intenție. Sous o transformă în listă de
            cumpărături și îți spune din ce magazin să cumperi.
          </p>
        </section>

        <PriceDisclaimer />

        <GeoPrompt
          onLocation={(l, source) => {
            setOrigin(l);
            setLocSource(source);
          }}
        />

        <section className="space-y-3">
          <RecipeInput onSubmit={handleParse} loading={parsing} />
          {parseError && (
            <p className="text-xs text-rose-300">{parseError}</p>
          )}
        </section>

        {recipe && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white/80">
                Listă de cumpărături
              </h2>
              <SaveListButton recipe={recipe} />
            </div>
            <IngredientList recipe={recipe} />
          </section>
        )}

        {recipe && (
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-white/80">
              Recomandare magazin
            </h2>
            <AlphaSlider alpha={alpha} onChange={setAlpha} />
            {recommending && !recommendation && (
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center text-sm text-white/60">
                Calculăm cel mai bun coș…
              </div>
            )}
            {recommendation && (
              <RecommendationView
                top={recommendation.top}
                split={recommendation.split}
                unmatched={recommendation.unmatched_ingredients}
                matchedCount={recommendation.matched_count}
                totalCount={recipe.ingredients.length}
              />
            )}
          </section>
        )}

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white/80">
              Magazine apropiate
              {locSource && (
                <span className="ml-2 text-[10px] uppercase text-white/40">
                  {locSource === 'gps'
                    ? 'GPS'
                    : locSource === 'manual'
                      ? 'cartier'
                      : 'centru'}
                </span>
              )}
            </h2>
            <span className="text-xs text-white/50">{stores.length} găsite</span>
          </div>
          <StoreMap
            origin={mapOrigin}
            stores={visibleStores}
            selectedId={selectedStoreId}
            onSelect={setSelectedStoreId}
          />
          <StoreList
            stores={visibleStores}
            selectedId={selectedStoreId}
            onSelect={(s) => setSelectedStoreId(s.id)}
          />
        </section>
      </main>
    </>
  );
}
