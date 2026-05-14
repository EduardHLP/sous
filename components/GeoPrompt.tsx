'use client';

import { useEffect, useState } from 'react';
import { BUCHAREST_CENTER, type LatLng } from '@/lib/geo/distance';

interface Props {
  onLocation: (latLng: LatLng, source: 'gps' | 'manual' | 'fallback') => void;
}

const NEIGHBORHOODS: Array<{ name: string; lat: number; lng: number }> = [
  { name: 'Universitate / Centru', lat: 44.4361, lng: 26.1027 },
  { name: 'Unirii', lat: 44.4269, lng: 26.1056 },
  { name: 'Floreasca', lat: 44.4731, lng: 26.1067 },
  { name: 'Dorobanți', lat: 44.4654, lng: 26.0998 },
  { name: 'Cotroceni', lat: 44.4347, lng: 26.0631 },
  { name: 'Drumul Taberei', lat: 44.4194, lng: 26.044 },
  { name: 'Militari', lat: 44.4366, lng: 26.0212 },
  { name: 'Berceni', lat: 44.396, lng: 26.1199 },
  { name: 'Pantelimon', lat: 44.4471, lng: 26.162 },
  { name: 'Titan', lat: 44.4282, lng: 26.1729 },
  { name: 'Crângași', lat: 44.4549, lng: 26.0517 },
  { name: 'Băneasa', lat: 44.506, lng: 26.083 },
];

const STORAGE_KEY = 'sous:location';

export function GeoPrompt({ onLocation }: Props) {
  const [requested, setRequested] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showManual, setShowManual] = useState(false);
  const [activeLabel, setActiveLabel] = useState<string | null>(null);

  // Try to restore previous choice on mount.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        lat: number;
        lng: number;
        source: 'gps' | 'manual';
        label?: string;
      };
      onLocation({ lat: parsed.lat, lng: parsed.lng }, parsed.source);
      setRequested(true);
      setActiveLabel(
        parsed.label ?? (parsed.source === 'gps' ? 'GPS' : 'Locație salvată'),
      );
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reset = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setRequested(false);
    setError(null);
    setShowManual(false);
    setActiveLabel(null);
  };

  const persist = (l: LatLng, source: 'gps' | 'manual', label?: string) => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...l, source, label }),
      );
    } catch {
      // private mode, ignore
    }
  };

  const requestGps = () => {
    if (!navigator.geolocation) {
      setError('Geolocația nu este disponibilă pe acest dispozitiv.');
      return;
    }
    setRequested(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const l = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        persist(l, 'gps', 'GPS');
        setActiveLabel('GPS');
        onLocation(l, 'gps');
      },
      () => {
        setError('Acces refuzat. Alege un cartier sau folosește centrul orașului.');
        setShowManual(true);
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300_000 },
    );
  };

  const pickNeighborhood = (n: { name: string; lat: number; lng: number }) => {
    persist(n, 'manual', n.name);
    setActiveLabel(n.name);
    onLocation(n, 'manual');
    setRequested(true);
    setShowManual(false);
  };

  const useFallback = () => {
    persist(BUCHAREST_CENTER, 'manual', 'Centru București');
    setActiveLabel('Centru București');
    onLocation(BUCHAREST_CENTER, 'fallback');
    setRequested(true);
  };

  // Once a location is set and the manual picker is closed, render a compact
  // pill that lets the user change it.
  if (requested && !showManual && !error) {
    return (
      <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5">
        <p className="text-xs text-white/70">
          Locație: <span className="text-white">{activeLabel ?? 'setată'}</span>
        </p>
        <button
          onClick={reset}
          className="rounded-full border border-white/15 px-3 py-1 text-[11px] font-medium text-white/80 hover:bg-white/10"
        >
          Schimbă
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <h2 className="text-sm font-semibold text-white">Unde te afli?</h2>
      <p className="mt-1 text-xs text-white/60">
        Folosim locația ta doar local, ca să găsim magazinele din apropiere.
        Nimic nu se salvează pe server fără permisiunea ta.
      </p>
      {!showManual && (
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            onClick={requestGps}
            className="rounded-full bg-brand-500 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-600"
          >
            Folosește locația mea
          </button>
          <button
            onClick={() => setShowManual(true)}
            className="rounded-full border border-white/15 px-4 py-2 text-xs text-white/80 hover:bg-white/5"
          >
            Aleg un cartier
          </button>
          <button
            onClick={useFallback}
            className="rounded-full px-4 py-2 text-xs text-white/40 hover:text-white/80"
          >
            Folosește centrul Bucureștiului
          </button>
        </div>
      )}
      {showManual && (
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {NEIGHBORHOODS.map((n) => (
            <button
              key={n.name}
              onClick={() => pickNeighborhood(n)}
              className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-white/80 hover:bg-white/[0.06]"
            >
              {n.name}
            </button>
          ))}
        </div>
      )}
      {error && (
        <p className="mt-3 text-xs text-rose-300">{error}</p>
      )}
    </div>
  );
}
