'use client';

import type { ParsedIngredient, ParsedRecipe } from '@/lib/ai/schemas';

interface Props {
  recipe: ParsedRecipe;
  onAdjustServings?: (newServings: number) => void;
}

export function IngredientList({ recipe, onAdjustServings }: Props) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-white">
            {recipe.recipe_name}
          </h3>
          <p className="text-xs text-white/50">
            {recipe.servings} porții · {recipe.estimated_prep_time_minutes} min
          </p>
        </div>
        {onAdjustServings && (
          <div className="flex items-center gap-2 rounded-full border border-white/10 px-1 py-0.5">
            <button
              onClick={() =>
                onAdjustServings(Math.max(1, recipe.servings - 1))
              }
              className="grid h-7 w-7 place-items-center rounded-full text-white/70 hover:bg-white/10"
              aria-label="Scade porții"
            >
              −
            </button>
            <span className="min-w-[1.5rem] text-center text-sm">
              {recipe.servings}
            </span>
            <button
              onClick={() =>
                onAdjustServings(Math.min(50, recipe.servings + 1))
              }
              className="grid h-7 w-7 place-items-center rounded-full text-white/70 hover:bg-white/10"
              aria-label="Crește porții"
            >
              +
            </button>
          </div>
        )}
      </div>

      <ul className="mt-3 space-y-2">
        {recipe.ingredients.map((ing: ParsedIngredient, i: number) => (
          <li
            key={`${ing.name}-${i}`}
            className="flex items-baseline justify-between gap-4 border-b border-white/5 pb-2 last:border-b-0"
          >
            <span className="text-sm text-white/90">
              {ing.name}
              {ing.optional && (
                <span className="ml-2 rounded-full bg-white/5 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-white/40">
                  opțional
                </span>
              )}
            </span>
            <span className="shrink-0 text-sm text-white/60">
              {ing.quantity} {ing.unit}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
