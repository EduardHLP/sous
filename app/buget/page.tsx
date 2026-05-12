'use client';

import { useState } from 'react';
import { Header } from '@/components/Header';
import { formatRON } from '@/lib/utils';
import type { BudgetMealsResult } from '@/lib/ai/schemas';

export default function BudgetPage() {
  const [text, setText] = useState('Am 150 lei pentru 4 zile, 3 persoane.');
  const [budget, setBudget] = useState(150);
  const [days, setDays] = useState(4);
  const [servings, setServings] = useState(3);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BudgetMealsResult | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/budget-meals', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          text,
          budget_ron: budget,
          days,
          servings,
        }),
      });
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error(e.message ?? `HTTP ${res.status}`);
      }
      setResult(await res.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Eroare necunoscută');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <main className="space-y-5 p-4">
        <section>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Mod buget
          </h1>
          <p className="mt-1 text-sm text-white/60">
            Spune-ne câți lei ai, câte zile și pentru câți oameni. Sous
            propune 3-5 rețete și o listă unificată de cumpărături.
          </p>
        </section>

        <form
          onSubmit={submit}
          className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4"
        >
          <textarea
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full resize-none rounded-xl bg-black/30 p-3 text-sm text-white outline-none placeholder:text-white/35"
            placeholder="Ex: am 100 lei pentru 3 zile, 2 persoane, fără carne de porc"
          />
          <div className="grid grid-cols-3 gap-2">
            <NumField label="Buget (lei)" value={budget} min={20} max={1000} onChange={setBudget} />
            <NumField label="Zile" value={days} min={1} max={14} onChange={setDays} />
            <NumField label="Persoane" value={servings} min={1} max={12} onChange={setServings} />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-brand-500 py-2.5 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
          >
            {loading ? 'Se generează…' : 'Generează planul'}
          </button>
        </form>

        {error && <p className="text-xs text-rose-300">{error}</p>}

        {result && (
          <section className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <h2 className="text-base font-semibold text-white">
                Plan pentru {formatRON(result.budget_ron)} · {result.days} zile · {result.servings} persoane
              </h2>
              <p className="mt-1 text-xs text-white/50">
                {result.recipes.length} rețete · {result.unified_shopping_list.length} produse pe listă
              </p>
            </div>

            <div className="space-y-3">
              {result.recipes
                .slice()
                .sort((a, b) => a.recommended_day - b.recommended_day)
                .map((r, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-white">
                        Ziua {r.recommended_day}: {r.recipe_name}
                      </h3>
                      <span className="text-[10px] uppercase tracking-wide text-white/40">
                        {r.servings} porții · {r.estimated_prep_time_minutes} min
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-white/60">{r.rationale}</p>
                    <ul className="mt-2 grid grid-cols-1 gap-1 text-xs sm:grid-cols-2">
                      {r.ingredients.map((ing, j) => (
                        <li key={j} className="flex justify-between text-white/70">
                          <span className="truncate">{ing.name}</span>
                          <span className="text-white/40">
                            {ing.quantity} {ing.unit}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>

            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.05] p-4">
              <h3 className="text-sm font-semibold text-white">Listă unificată de cumpărături</h3>
              <ul className="mt-3 grid grid-cols-1 gap-1 text-xs sm:grid-cols-2">
                {result.unified_shopping_list.map((ing, i) => (
                  <li key={i} className="flex justify-between text-white/80">
                    <span className="truncate">{ing.name}</span>
                    <span className="text-white/50">
                      {ing.quantity} {ing.unit}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>
    </>
  );
}

function NumField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="flex flex-col gap-1 text-[11px] uppercase tracking-wide text-white/40">
      {label}
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="rounded-xl bg-black/30 px-3 py-2 text-base text-white outline-none"
      />
    </label>
  );
}
