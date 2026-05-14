import type { AuchanProduct } from './types';

/**
 * Match seed products to Auchan SKUs.
 *
 * Scoring is intentionally simple and deterministic so we can debug bad
 * matches by eye. Higher score = better match.
 *
 * Signals (additive):
 * - Brand exact match: +0.4
 * - Brand token in candidate name: +0.2
 * - Token overlap (Jaccard on name tokens, RO-aware): up to +0.4
 * - Pack size match (e.g. "1l", "500g"): +0.15
 * - Penalize candidates that are clearly unrelated (e.g. seed = "lapte" but
 *   candidate is "ciocolată cu lapte"): -0.3 if any of a small blocklist of
 *   tokens appears in the candidate but not the seed.
 */

export interface SeedRef {
  name: string;
  brand: string | null;
  unit: string;
  unit_size: number;
}

export interface MatchResult {
  candidate: AuchanProduct;
  score: number;
  reasons: string[];
}

const STOPWORDS = new Set([
  'de',
  'cu',
  'din',
  'la',
  'pentru',
  'fără',
  'fara',
  'și',
  'si',
  'a',
  'al',
  'ale',
  'pe',
  'ml',
  'g',
  'kg',
  'l',
  'buc',
  'gr',
]);

// Tokens that, when present in the candidate, suggest a wholly different
// category (e.g. flavored variants when we asked for plain).
const CONFUSERS = ['ciocolat', 'cacao', 'fructe', 'vanil', 'capsun', 'gust'];

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // strip diacritics
    .replace(/[^a-z0-9\s.,%-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokens(s: string): string[] {
  return normalize(s)
    .split(/[\s,.;:]+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

function packPattern(unit: string, size: number): RegExp | null {
  // Build a forgiving regex like /\b1\.5\s*l\b/ or /\b500\s*g\b/.
  // Handle "l" and "ml", "kg" and "g".
  const u = unit.toLowerCase();
  const escSize = String(size).replace('.', '[\\.,]');
  if (u === 'l') {
    return new RegExp(`\\b${escSize}\\s*l\\b|\\b${Math.round(size * 1000)}\\s*ml\\b`, 'i');
  }
  if (u === 'ml') {
    return new RegExp(`\\b${escSize}\\s*ml\\b`, 'i');
  }
  if (u === 'kg') {
    return new RegExp(`\\b${escSize}\\s*kg\\b|\\b${Math.round(size * 1000)}\\s*g\\b`, 'i');
  }
  if (u === 'g') {
    return new RegExp(`\\b${escSize}\\s*g\\b`, 'i');
  }
  if (u === 'buc') {
    return new RegExp(`\\b${escSize}\\s*(buc|bucati|x)\\b`, 'i');
  }
  return null;
}

export function scoreMatch(seed: SeedRef, candidate: AuchanProduct): MatchResult {
  const reasons: string[] = [];
  let score = 0;

  const seedTokens = new Set(tokens(seed.name));
  const candTokens = new Set(tokens(candidate.name));

  // Brand handling.
  if (seed.brand && candidate.brand) {
    const sb = normalize(seed.brand);
    const cb = normalize(candidate.brand);
    if (sb === cb) {
      score += 0.4;
      reasons.push(`brand=match(${sb})`);
    } else if (sb.includes(cb) || cb.includes(sb)) {
      score += 0.25;
      reasons.push(`brand=partial(${sb}/${cb})`);
    }
  } else if (seed.brand && !candidate.brand) {
    // Both sides missing → skip; one-sided missing brand is mild signal.
  }

  // Token overlap (Jaccard).
  const inter = new Set([...seedTokens].filter((t) => candTokens.has(t)));
  const union = new Set([...seedTokens, ...candTokens]);
  const jaccard = union.size === 0 ? 0 : inter.size / union.size;
  const overlap = Math.min(0.4, jaccard * 0.8);
  score += overlap;
  if (inter.size > 0) {
    reasons.push(`tokens=${[...inter].slice(0, 3).join(',')}`);
  }

  // Pack size.
  const re = packPattern(seed.unit, seed.unit_size);
  if (re) {
    const haystack = normalize(candidate.name);
    if (re.test(haystack)) {
      score += 0.15;
      reasons.push(`pack=match(${seed.unit_size}${seed.unit})`);
    }
  }

  // Confusion penalty: candidate has flavor/variant tokens the seed doesn't.
  const candNorm = normalize(candidate.name);
  const seedNorm = normalize(seed.name);
  for (const c of CONFUSERS) {
    if (candNorm.includes(c) && !seedNorm.includes(c)) {
      score -= 0.3;
      reasons.push(`confuser=${c}`);
      break;
    }
  }

  if (!candidate.available) {
    score -= 0.1;
    reasons.push('unavailable');
  }

  return { candidate, score, reasons };
}

/**
 * Pick the best match from candidates. Returns null if no candidate clears
 * the minimum confidence threshold.
 */
export function bestMatch(
  seed: SeedRef,
  candidates: AuchanProduct[],
  minScore = 0.45,
): MatchResult | null {
  if (candidates.length === 0) return null;
  const scored = candidates.map((c) => scoreMatch(seed, c));
  scored.sort((a, b) => b.score - a.score);
  const top = scored[0];
  if (!top || top.score < minScore) return null;
  return top;
}
