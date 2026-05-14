import { politeFetchJson } from '../http';
import {
  vtexToAuchanProduct,
  type AuchanProduct,
  type VtexProduct,
} from './types';

const BASE = 'https://www.auchan.ro';

const BROWSER_HEADERS = {
  // Auchan's lightweight bot filter rejects requests with bot-shaped UAs.
  // We send a realistic browser UA. Note: we still identify ourselves via
  // honest behavior (rate-limited, single connection, no fingerprint spoofing).
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  Accept: 'application/json, text/plain, */*',
  'Accept-Language': 'ro-RO,ro;q=0.9,en;q=0.5',
  Referer: BASE + '/',
};

/**
 * Search products by free text. VTEX's `ft` parameter does fuzzy tokenized
 * matching across name + brand + tags.
 *
 * Auchan's crude bot filter returns 400 "Scripts are not allowed!" on certain
 * characters in the query: `+`, `%`, and other percent-escaped specials. We
 * strip them at the source rather than try to escape around the filter.
 */
function sanitizeQuery(q: string): string {
  return q
    .replace(/[+%&#?()'"\[\]{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function searchAuchanProducts(
  query: string,
  limit = 5,
): Promise<AuchanProduct[]> {
  const clean = sanitizeQuery(query);
  if (!clean) return [];
  const encoded = encodeURIComponent(clean).replace(/\+/g, '%20');
  const url = `${BASE}/api/catalog_system/pub/products/search/?ft=${encoded}&_from=0&_to=${Math.max(0, limit - 1)}`;
  const raw = await politeFetchJson<VtexProduct[]>(url, {
    capacity: 1,
    refillPerSec: 1, // 1 req/sec — be polite
    retries: 2,
    headers: BROWSER_HEADERS,
  });
  const out: AuchanProduct[] = [];
  for (const p of raw ?? []) {
    const normalized = vtexToAuchanProduct(p);
    if (normalized) out.push(normalized);
  }
  return out;
}

/**
 * Fetch a product by its EAN barcode. Useful for re-verifying a previously
 * matched SKU.
 */
export async function findAuchanProductByEan(
  ean: string,
): Promise<AuchanProduct | null> {
  const url = `${BASE}/api/catalog_system/pub/products/search/?fq=alternateIds_Ean:${encodeURIComponent(ean)}`;
  try {
    const raw = await politeFetchJson<VtexProduct[]>(url, {
      capacity: 1,
      refillPerSec: 1,
      headers: BROWSER_HEADERS,
    });
    const p = raw?.[0];
    if (!p) return null;
    return vtexToAuchanProduct(p);
  } catch {
    return null;
  }
}
