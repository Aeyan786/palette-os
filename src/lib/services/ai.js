/**
 * AI palette suggestions.
 *
 * Today: resolves locally with the curated mock engine (no network, no API key).
 * Later: replace the body with a call to a Next.js route handler, e.g.
 *
 *   const res = await fetch('/api/palettes/suggest', {
 *     method: 'POST',
 *     headers: { 'Content-Type': 'application/json' },
 *     body: JSON.stringify({ brief, count }),
 *     signal,
 *   });
 *   return res.json();
 *
 * The route handler would prompt a model for the same `{ understood, suggestions }`
 * shape and run each palette through `normalizePalette` before returning it.
 */
import { generateSuggestions } from '@/lib/ai/mockEngine';
import { latency } from '@/lib/storage';

export const AI_MODE = 'preview'; // 'preview' (local library) | 'live' (model-backed)

export async function suggestPalettes(brief, { count = 3, signal } = {}) {
  const text = String(brief || '').trim();
  if (!text) throw new Error('Describe the product, brand or mood you’re designing for.');
  await latency(900 + Math.min(text.length * 8, 500));
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
  return generateSuggestions(text.slice(0, 240), { count });
}
