'use client';

import { useState } from 'react';

const STORAGE_KEY = 'sous:disclaimer-dismissed-v1';

export function PriceDisclaimer() {
  const [dismissed, setDismissed] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  if (dismissed) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // ignore
    }
  };

  return (
    <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-3">
      <div className="flex items-start gap-3">
        <span aria-hidden className="mt-0.5 text-amber-300">⚠</span>
        <div className="flex-1 text-xs leading-relaxed text-amber-100/90">
          <p className="font-semibold text-amber-200">
            Prețurile sunt momentan orientative.
          </p>
          <p className="mt-1 text-amber-100/70">
            Lucrăm la conectarea cu surse reale (Auchan e primul). Până atunci,
            cifrele afișate sunt estimări — folosește-le ca să compari, nu ca să
            te bazezi pe sumă exactă.
          </p>
        </div>
        <button
          onClick={dismiss}
          className="rounded-md px-2 py-1 text-xs text-amber-200/60 hover:bg-amber-500/10 hover:text-amber-100"
          aria-label="Ascunde"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
