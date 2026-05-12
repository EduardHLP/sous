'use client';

import { CHAIN_DOMAINS, CHAIN_LABELS } from '@/lib/db/types';
import { formatDistance, formatRON, timeAgo } from '@/lib/utils';
import type {
  RankedStore,
  SplitRecommendation,
} from '@/lib/recommendation/score';
import type { ParsedIngredient } from '@/lib/ai/schemas';

interface Props {
  top: RankedStore[];
  split: SplitRecommendation | null;
  unmatched: ParsedIngredient[];
  matchedCount: number;
  totalCount: number;
}

const CHAIN_BG: Record<string, string> = {
  lidl: 'bg-yellow-400 text-black',
  kaufland: 'bg-red-600 text-white',
  carrefour: 'bg-blue-700 text-white',
  mega_image: 'bg-rose-600 text-white',
  penny: 'bg-red-700 text-white',
  auchan: 'bg-red-500 text-white',
};

export function RecommendationView({
  top,
  split,
  unmatched,
  matchedCount,
  totalCount,
}: Props) {
  if (top.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center text-sm text-white/60">
        Nu am găsit magazine în raza setată. Mărește raza sau încearcă alt cartier.
      </div>
    );
  }

  const cheapest = [...top].sort((a, b) => a.total_cost_ron - b.total_cost_ron)[0]!;
  const bestQuality = [...top].sort((a, b) => b.avg_quality - a.avg_quality)[0]!;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
        <div className="text-xs uppercase tracking-wide text-white/40">Sumar</div>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <SummaryRow
            label="Cel mai ieftin"
            store={cheapest}
            value={formatRON(cheapest.total_cost_ron)}
            accent="text-emerald-300"
          />
          <SummaryRow
            label="Cea mai bună calitate"
            store={bestQuality}
            value={`${bestQuality.avg_quality.toFixed(1)} pct`}
            accent="text-violet-300"
          />
        </div>
        <p className="mt-3 text-xs text-white/40">
          Match: {matchedCount}/{totalCount} ingrediente
          {unmatched.length > 0
            ? ` · neidentificate: ${unmatched.map((u) => u.name).join(', ')}`
            : ''}
        </p>
        <p className="mt-2 text-[11px] text-white/30">
          Prețurile sunt orientative. Pot diferi față de prețul real din magazin.
        </p>
      </div>

      {split && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.05] p-4">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-200">
              Split optim
            </span>
            <span className="text-sm font-medium text-white">
              Economisești {formatRON(split.savings_ron)}
            </span>
          </div>
          <p className="mt-2 text-xs text-white/70">
            Mergi la{' '}
            <strong>{CHAIN_LABELS[split.store_a.store.chain]}</strong> și la{' '}
            <strong>{CHAIN_LABELS[split.store_b.store.chain]}</strong> ·
            total {formatRON(split.total_cost_ron)}.
          </p>
          <ul className="mt-3 grid grid-cols-1 gap-1 text-xs text-white/70 sm:grid-cols-2">
            {split.assignment.slice(0, 8).map((a, i) => (
              <li key={i} className="flex items-center gap-2">
                <span
                  className={`grid h-5 w-5 place-items-center rounded text-[9px] font-bold ${
                    CHAIN_BG[a.chain] ?? 'bg-white/10'
                  }`}
                >
                  {CHAIN_LABELS[a.chain].slice(0, 2).toUpperCase()}
                </span>
                <span className="truncate">{a.ingredient.name}</span>
                <span className="ml-auto text-white/50">
                  {formatRON(a.price_ron)}
                </span>
              </li>
            ))}
          </ul>
          {split.assignment.length > 8 && (
            <p className="mt-1 text-[10px] text-white/40">
              + încă {split.assignment.length - 8} produse
            </p>
          )}
        </div>
      )}

      <ol className="space-y-3">
        {top.map((store, i) => (
          <StoreCard key={store.store.id} store={store} rank={i + 1} />
        ))}
      </ol>
    </div>
  );
}

function SummaryRow({
  label,
  store,
  value,
  accent,
}: {
  label: string;
  store: RankedStore;
  value: string;
  accent: string;
}) {
  return (
    <div className="rounded-xl bg-black/30 p-3">
      <div className="text-[11px] uppercase tracking-wide text-white/40">
        {label}
      </div>
      <div className="mt-1 flex items-center justify-between gap-2">
        <span className="truncate text-sm font-medium text-white">
          {CHAIN_LABELS[store.store.chain]} · {store.store.name.split(' ').slice(-1)[0]}
        </span>
        <span className={`text-sm font-semibold ${accent}`}>{value}</span>
      </div>
    </div>
  );
}

function StoreCard({ store, rank }: { store: RankedStore; rank: number }) {
  return (
    <li className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <div className="flex items-start gap-3">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/10 text-sm font-bold text-white">
          {rank}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className={`grid h-6 px-2 place-items-center rounded text-[10px] font-bold ${
                CHAIN_BG[store.store.chain] ?? 'bg-white/10 text-white'
              }`}
            >
              {CHAIN_LABELS[store.store.chain]}
            </span>
            <span className="truncate text-sm text-white">
              {store.store.name}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-white/50">
            {store.store.address} · {formatDistance(store.store.distance_km)}
          </p>
        </div>
        <div className="text-right">
          <div className="text-lg font-semibold text-white">
            {formatRON(store.total_cost_ron)}
          </div>
          <div className="text-[11px] text-white/40">
            calitate {store.avg_quality.toFixed(1)} / final{' '}
            {(store.final_score * 100).toFixed(0)}%
          </div>
        </div>
      </div>

      <details className="mt-3">
        <summary className="cursor-pointer text-xs text-white/60 hover:text-white">
          Detaliere {store.covered_count}/{store.items.length} produse
        </summary>
        <ul className="mt-2 space-y-1 text-xs">
          {store.items.map((it, i) => (
            <li
              key={i}
              className="flex items-center justify-between gap-3 border-b border-white/5 py-1 last:border-b-0"
            >
              <span className="truncate text-white/80">
                {it.ingredient.name}
                {it.product && it.product.name !== it.ingredient.name && (
                  <span className="ml-1 text-white/40">→ {it.product.name}</span>
                )}
              </span>
              <span className="shrink-0 text-white/60">
                {it.price_ron !== null ? (
                  <>
                    {formatRON(it.price_ron)}
                    {it.checked_at && (
                      <span className="ml-2 text-[10px] text-white/30">
                        via {CHAIN_DOMAINS[store.store.chain]} · {timeAgo(it.checked_at)}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="text-rose-300/80">indisponibil</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </details>
    </li>
  );
}
