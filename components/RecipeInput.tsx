'use client';

import { useState, useTransition } from 'react';
import { cn } from '@/lib/utils';

const CHIPS = [
  'Azi seară',
  'Toată săptămâna',
  'Sub un anumit buget',
  'Vegetarian',
  'Rapid (<30 min)',
  'Tradițional românesc',
];

interface Props {
  onSubmit: (text: string, chips: string[]) => void | Promise<void>;
  loading?: boolean;
  placeholder?: string;
}

export function RecipeInput({ onSubmit, loading, placeholder }: Props) {
  const [text, setText] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();

  const toggleChip = (chip: string) => {
    setSelected((prev) =>
      prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim().length < 3) return;
    startTransition(() => {
      void onSubmit(text.trim(), selected);
    });
  };

  const isLoading = loading || pending;

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        {CHIPS.map((chip) => {
          const active = selected.includes(chip);
          return (
            <button
              key={chip}
              type="button"
              onClick={() => toggleChip(chip)}
              className={cn(
                'whitespace-nowrap rounded-full border px-3 py-1.5 text-xs transition',
                active
                  ? 'border-brand-500 bg-brand-500/15 text-brand-100'
                  : 'border-white/10 bg-white/[0.03] text-white/70 hover:bg-white/[0.06]',
              )}
            >
              {chip}
            </button>
          );
        })}
      </div>

      <div className="relative rounded-2xl border border-white/10 bg-white/[0.04] focus-within:border-brand-500/60">
        <textarea
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={
            placeholder ??
            'Ex: vreau să fac sarmale pentru 6 persoane, cu varză murată'
          }
          className="w-full resize-none rounded-2xl bg-transparent p-4 pr-24 text-base text-white placeholder-white/35 outline-none"
        />
        <button
          type="submit"
          disabled={isLoading || text.trim().length < 3}
          className={cn(
            'absolute bottom-3 right-3 rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow transition',
            'disabled:cursor-not-allowed disabled:opacity-50 enabled:hover:bg-brand-600',
          )}
        >
          {isLoading ? '...' : 'Generează'}
        </button>
      </div>
      <p className="text-xs text-white/40">
        Apasă <kbd className="rounded bg-white/10 px-1">Generează</kbd> sau scrie
        o intenție liberă — Claude o transformă în listă de ingrediente.
      </p>
    </form>
  );
}
