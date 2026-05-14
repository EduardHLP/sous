/**
 * Polite HTTP client for scrapers.
 *
 * Design goals:
 * - Identifiable User-Agent (no spoofing — be honest who we are).
 * - Token-bucket rate limit per host (default 1 req/sec).
 * - Optional retry with exponential backoff on transient failures.
 * - JSON helper that throws on non-2xx.
 *
 * NOT a stealth client. If a site has anti-bot protection (Akamai, Cloudflare
 * bot manager), this will be blocked — and we accept that. We only scrape
 * sources that publicly serve data to anonymous visitors.
 */

const DEFAULT_UA =
  'SousBot/1.0 (+https://sous.app/bot; comparison shopping for Bucharest)';

interface HostBucket {
  tokens: number;
  capacity: number;
  refillPerSec: number;
  lastRefill: number;
}

const buckets = new Map<string, HostBucket>();

function getBucket(host: string, capacity: number, refillPerSec: number): HostBucket {
  let b = buckets.get(host);
  if (!b) {
    b = { tokens: capacity, capacity, refillPerSec, lastRefill: Date.now() };
    buckets.set(host, b);
  }
  return b;
}

async function take(host: string, capacity: number, refillPerSec: number): Promise<void> {
  const b = getBucket(host, capacity, refillPerSec);
  while (true) {
    const now = Date.now();
    const elapsed = (now - b.lastRefill) / 1000;
    b.tokens = Math.min(b.capacity, b.tokens + elapsed * b.refillPerSec);
    b.lastRefill = now;
    if (b.tokens >= 1) {
      b.tokens -= 1;
      return;
    }
    const waitMs = Math.ceil(((1 - b.tokens) / b.refillPerSec) * 1000);
    await new Promise((r) => setTimeout(r, waitMs));
  }
}

export interface PoliteFetchOptions {
  /** Tokens in the bucket. Default 1. */
  capacity?: number;
  /** Refill rate per second. Default 1 (= 1 req/sec). */
  refillPerSec?: number;
  /** Extra headers to merge. */
  headers?: Record<string, string>;
  /** Number of retries on 5xx / network error. Default 2. */
  retries?: number;
  /** AbortSignal for cancellation. */
  signal?: AbortSignal;
}

export async function politeFetch(
  url: string,
  opts: PoliteFetchOptions = {},
): Promise<Response> {
  const {
    capacity = 1,
    refillPerSec = 1,
    headers = {},
    retries = 2,
    signal,
  } = opts;

  const host = new URL(url).host;
  let lastErr: unknown = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    await take(host, capacity, refillPerSec);
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': DEFAULT_UA,
          Accept: 'application/json, text/html;q=0.9, */*;q=0.5',
          'Accept-Language': 'ro-RO,ro;q=0.9,en;q=0.5',
          ...headers,
        },
        signal,
      });
      // Retry only on 5xx; 4xx is permanent (don't hammer).
      if (res.status >= 500 && attempt < retries) {
        await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
        continue;
      }
      return res;
    } catch (e) {
      lastErr = e;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
        continue;
      }
      throw e;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error('fetch failed');
}

export async function politeFetchJson<T>(
  url: string,
  opts?: PoliteFetchOptions,
): Promise<T> {
  const res = await politeFetch(url, opts);
  if (!res.ok) {
    throw new Error(`${res.status} ${res.statusText} for ${url}`);
  }
  return (await res.json()) as T;
}
