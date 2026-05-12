'use client';

import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import { env } from '@/lib/env';
import { CHAIN_LABELS, type StoreWithDistance } from '@/lib/db/types';
import type { LatLng } from '@/lib/geo/distance';

const CHAIN_COLORS: Record<string, string> = {
  lidl: '#FCD34D',
  kaufland: '#DC2626',
  carrefour: '#1D4ED8',
  mega_image: '#E11D48',
  penny: '#B91C1C',
  auchan: '#F87171',
};

interface Props {
  origin: LatLng;
  stores: StoreWithDistance[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
}

export function StoreMap({ origin, stores, selectedId, onSelect }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<Map<string, mapboxgl.Marker>>(new Map());

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    if (!env.NEXT_PUBLIC_MAPBOX_TOKEN) {
      // Render placeholder when token is missing.
      return;
    }
    mapboxgl.accessToken = env.NEXT_PUBLIC_MAPBOX_TOKEN;
    mapRef.current = new mapboxgl.Map({
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [origin.lng, origin.lat],
      zoom: 12,
      attributionControl: true,
    });
    mapRef.current.addControl(
      new mapboxgl.NavigationControl({ showCompass: false }),
      'top-right',
    );
    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
      markersRef.current.clear();
    };
  }, [origin.lat, origin.lng]);

  // Centre on origin updates.
  useEffect(() => {
    mapRef.current?.flyTo({ center: [origin.lng, origin.lat], zoom: 12 });
  }, [origin.lat, origin.lng]);

  // Manage markers.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const seen = new Set<string>();
    for (const s of stores) {
      seen.add(s.id);
      const existing = markersRef.current.get(s.id);
      if (existing) {
        existing.setLngLat([s.lng, s.lat]);
        continue;
      }
      const el = document.createElement('button');
      el.type = 'button';
      el.title = `${CHAIN_LABELS[s.chain]} • ${s.name}`;
      el.style.cssText = `
        width: 22px; height: 22px; border-radius: 9999px;
        background: ${CHAIN_COLORS[s.chain] ?? '#fff'};
        border: 2px solid #0b0b0c;
        box-shadow: 0 1px 4px rgba(0,0,0,0.5);
        cursor: pointer;
      `;
      el.addEventListener('click', () => onSelect?.(s.id));
      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat([s.lng, s.lat])
        .addTo(map);
      markersRef.current.set(s.id, marker);
    }
    // Remove stale.
    for (const [id, marker] of markersRef.current.entries()) {
      if (!seen.has(id)) {
        marker.remove();
        markersRef.current.delete(id);
      }
    }
  }, [stores, onSelect]);

  // Highlight selected.
  useEffect(() => {
    for (const [id, m] of markersRef.current.entries()) {
      const el = m.getElement() as HTMLElement;
      el.style.transform = id === selectedId ? 'scale(1.4)' : 'scale(1)';
      el.style.zIndex = id === selectedId ? '10' : '1';
    }
    if (selectedId) {
      const m = markersRef.current.get(selectedId);
      if (m) mapRef.current?.flyTo({ center: m.getLngLat(), zoom: 14 });
    }
  }, [selectedId]);

  if (!env.NEXT_PUBLIC_MAPBOX_TOKEN) {
    return (
      <div className="grid h-64 place-items-center rounded-2xl border border-dashed border-white/15 bg-white/[0.03] text-center text-xs text-white/50">
        Setează <code className="rounded bg-white/10 px-1">NEXT_PUBLIC_MAPBOX_TOKEN</code> ca să vezi harta.
      </div>
    );
  }

  return <div ref={containerRef} className="h-64 w-full overflow-hidden rounded-2xl" />;
}
