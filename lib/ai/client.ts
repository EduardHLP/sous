import Anthropic from '@anthropic-ai/sdk';
import { env } from '@/lib/env';

/**
 * Default model for this app. We use the latest Sonnet because it has the
 * best price/quality for structured JSON extraction in Romanian.
 */
export const CLAUDE_MODEL = 'claude-sonnet-4-6';

let _client: Anthropic | null = null;
export function getAnthropic(): Anthropic {
  if (!_client) {
    _client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  }
  return _client;
}

/**
 * Extracts the first ```json ... ``` block from a string, or returns the
 * whole trimmed string. Claude with strong instructions almost always
 * outputs clean JSON, but this guards against the occasional preface.
 */
export function extractJson(text: string): string {
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (fence) return fence[1]!.trim();
  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return text.slice(firstBrace, lastBrace + 1);
  }
  return text.trim();
}
