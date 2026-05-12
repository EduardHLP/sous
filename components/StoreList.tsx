'use client';

import { CHAIN_LABELS, type StoreWithDistance } from '@/lib/db/types';
import { formatDistance } from '@/lib/utils';

const CHAIN_BG: Record<string, string> = {
  lidl: 'bg-yellow-400 text-black',
  kaufland: 'bg-red-600 text-white',
  carrefour: 'bg-blue-700 text-white',
  mega_image: 'bg-rose-600 text-white',
  penny: 'bg-red-700 text-white',
  auchan: 'bg-red-500 text-white',
};

interface Props {
  stores: StoreWithDistance[];
  onSelect?: (store: StoreWithDistance) => void;
  selectedId?: string | null;
}

export function StoreList({ stores, onSelect, selectedId }: Props) {
  if (stores.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center text-sm text-white/60">
        Niciun magazin în raza setată. Mărește raza sau introdu manual o adresă.
      </div>
    );
  }
  return (
    <ul className="space-y-2">
      {stores.map((s) => {
        const isSelected = selectedId === s.id;
        return (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => onSelect?.(s)}
              className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition ${
                isSelected
                  ? 'border-brand-500 bg-brand-500/10'
                  : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
              }`}
            >
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xs font-bold ${
                  CHAIN_BG[s.chain] ?? 'bg-white/10 text-white'
                }`}
              >
                {CHAIN_LABELS[s.chain].slice(0, 2).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-white">
                  {s.name}
                </span>
                <span className="block truncate text-xs text-white/50">
                  {s.address}
                </span>
              </span>
              <span className="shrink-0 text-xs text-white/70">
                {formatDistance(s.distance_km)}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
