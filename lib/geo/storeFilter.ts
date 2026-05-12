import type { Store, StoreWithDistance } from '@/lib/db/types';
import { haversineKm, type LatLng } from './distance';

export interface NearbyOptions {
  /** Radius in km. Default 5 km. */
  radiusKm?: number;
  /** Cap on the number of results returned. Default 50. */
  limit?: number;
}

export function nearbyStores(
  origin: LatLng,
  stores: Store[],
  opts: NearbyOptions = {},
): StoreWithDistance[] {
  const radius = opts.radiusKm ?? 5;
  const limit = opts.limit ?? 50;
  return stores
    .map((s) => ({
      ...s,
      distance_km: haversineKm(origin, { lat: s.lat, lng: s.lng }),
    }))
    .filter((s) => s.distance_km <= radius)
    .sort((a, b) => a.distance_km - b.distance_km)
    .slice(0, limit);
}
