'use client';

import { useEffect, useState } from 'react';
import { Header } from '@/components/Header';
import { createBrowserSupabaseClient } from '@/lib/db/client';
import type { ParsedIngredient } from '@/lib/ai/schemas';

interface SavedList {
  id: string;
  recipe_name: string;
  ingredients: ParsedIngredient[];
  created_at: string;
  source: 'local' | 'cloud';
}

const LOCAL_KEY = 'sous:saved-lists';

export default function SavedPage() {
  const [items, setItems] = useState<SavedList[]>([]);
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    void load();
  }, []);

  const load = async () => {
    const supabase = createBrowserSupabaseClient();
    const { data: u } = await supabase.auth.getUser();
    setAuthed(!!u.user);

    const cloud: SavedList[] = u.user
      ? await (async () => {
          const res = await fetch('/api/saved-lists');
          if (!res.ok) return [];
          const data = (await res.json()) as { items: any[] };
          return data.items.map((x) => ({
            id: x.id,
            recipe_name: x.recipe_name,
            ingredients: x.ingredients,
            created_at: x.created_at,
            source: 'cloud' as const,
          }));
        })()
      : [];

    let local: SavedList[] = [];
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Array<{
          id: string;
          recipe_name: string;
          ingredients: ParsedIngredient[];
          created_at: string;
        }>;
        local = parsed.map((x) => ({ ...x, source: 'local' as const }));
      }
    } catch {
      // ignore
    }

    setItems([...cloud, ...local].sort((a, b) => b.created_at.localeCompare(a.created_at)));
  };

  const removeLocal = (id: string) => {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      const list = raw ? JSON.parse(raw) : [];
      const next = list.filter((x: { id: string }) => x.id !== id);
      localStorage.setItem(LOCAL_KEY, JSON.stringify(next));
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch {
      // ignore
    }
  };

  return (
    <>
      <Header />
      <main className="space-y-4 p-4">
        <section>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Liste salvate
          </h1>
          <p className="mt-1 text-sm text-white/60">
            {authed === false
              ? 'Listele se salvează local pe acest dispozitiv. Conectează-te ca să le sincronizezi.'
              : 'Listele sunt sincronizate între device-urile tale.'}
          </p>
        </section>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center text-sm text-white/50">
            Încă nu ai liste salvate. Generează o rețetă pe pagina principală și apasă &laquo;Salvează&raquo;.
          </div>
        ) : (
          <ul className="space-y-3">
            {items.map((it) => (
              <li key={`${it.source}-${it.id}`} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-white">{it.recipe_name}</h2>
                  <span className="text-[10px] uppercase tracking-wide text-white/40">
                    {it.source === 'cloud' ? 'cloud' : 'local'}
                  </span>
                </div>
                <ul className="mt-2 grid grid-cols-1 gap-1 text-xs sm:grid-cols-2">
                  {it.ingredients.map((ing, i) => (
                    <li key={i} className="flex justify-between text-white/70">
                      <span className="truncate">{ing.name}</span>
                      <span className="text-white/40">
                        {ing.quantity} {ing.unit}
                      </span>
                    </li>
                  ))}
                </ul>
                {it.source === 'local' && (
                  <div className="mt-3 text-right">
                    <button
                      onClick={() => removeLocal(it.id)}
                      className="text-xs text-rose-300 hover:underline"
                    >
                      Șterge local
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
