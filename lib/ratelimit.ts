/**
 * Minimal in-memory rate limiter — good enough for MVP single-instance
 * deployments. Swap to @upstash/ratelimit for production multi-region.
 *
 * Token bucket: capacity tokens refilled at `refillPerSec` per second.
 */

interface Bucket {
  tokens: number;
  updated: number;
}

const buckets = new Map<string, Bucket>();

export interface RateLimitOptions {
  capacity: number;
  refillPerSec: number;
}

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  retryAfterMs: number;
}

export function rateLimit(
  key: string,
  opts: RateLimitOptions,
): RateLimitResult {
  const now = Date.now();
  const existing = buckets.get(key);
  const bucket: Bucket = existing ?? { tokens: opts.capacity, updated: now };

  const elapsedSec = (now - bucket.updated) / 1000;
  bucket.tokens = Math.min(
    opts.capacity,
    bucket.tokens + elapsedSec * opts.refillPerSec,
  );
  bucket.updated = now;

  if (bucket.tokens < 1) {
    const need = 1 - bucket.tokens;
    const retryAfterMs = Math.ceil((need / opts.refillPerSec) * 1000);
    buckets.set(key, bucket);
    return { ok: false, remaining: 0, retryAfterMs };
  }

  bucket.tokens -= 1;
  buckets.set(key, bucket);
  return { ok: true, remaining: Math.floor(bucket.tokens), retryAfterMs: 0 };
}

export function clientKey(request: Request): string {
  const fwd = request.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0]!.trim();
  const real = request.headers.get('x-real-ip');
  if (real) return real;
  return 'unknown';
}
