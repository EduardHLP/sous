'use client';

import { useEffect, useState } from 'react';
import type { ParsedRecipe } from '@/lib/ai/schemas';
import { createBrowserSupabaseClient } from '@/lib/db/client';

const LOCAL_KEY = 'sous:saved-lists';

interface LocalSavedList {
  id: string;
  recipe_name: string;
  ingredients: ParsedRecipe['ingredients'];
  created_at: string;
}

export function SaveListButton({ recipe }: { recipe: ParsedRecipe }) {
  const [saved, setSaved] = useState(false);
  const [working, setWorking] = useState(false);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    const supabase = createBrowserSupabaseClient();
    supabase.auth.getUser().then(({ data }) => setAuthed(!!data.user));
  }, []);

  const save = async () => {
    setWorking(true);
    try {
      if (authed) {
        const supabase = createBrowserSupabaseClient();
        const { data: u } = await supabase.auth.getUser();
        if (u.user) {
          await supabase.from('saved_lists').insert({
            user_id: u.user.id,
            recipe_name: recipe.recipe_name,
            ingredients: recipe.ingredients,
          });
        }
      } else {
        const raw = localStorage.getItem(LOCAL_KEY);
        const list: LocalSavedList[] = raw ? JSON.parse(raw) : [];
        list.unshift({
          id: crypto.randomUUID(),
          recipe_name: recipe.recipe_name,
          ingredients: recipe.ingredients,
          created_at: new Date().toISOString(),
        });
        localStorage.setItem(LOCAL_KEY, JSON.stringify(list.slice(0, 30)));
      }
      setSaved(true);
    } finally {
      setWorking(false);
    }
  };

  return (
    <button
      onClick={save}
      disabled={saved || working}
      className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/80 hover:bg-white/5 disabled:opacity-50"
    >
      {saved ? 'Salvat ✓' : working ? 'Se salvează…' : 'Salvează rețeta'}
    </button>
  );
}
