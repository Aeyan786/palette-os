/**
 * On-device stand-in for AI palette generation.
 *
 * It reads a short brief, scores the curated library by tags/synonyms, applies mood
 * modifiers it can detect ("dark", "muted", "warm"…), and builds an extra palette
 * around any color word it finds. Output shape matches what a real model endpoint
 * will return, so the UI does not change when the engine is swapped.
 */
import { PALETTE_LIBRARY } from '@/data/palettes';
import { createPalette, deriveTokens } from '@/lib/palette';
import { hashString, paletteFromHue, paletteVariations, seededRandom } from '@/lib/generate';
import { shiftOklch } from '@/lib/color';

const SYNONYMS = {
  saas: ['software', 'platform', 'b2b', 'tool', 'app', 'product'],
  dashboard: ['admin', 'console', 'panel', 'analytics', 'metrics', 'reporting', 'internal'],
  luxury: ['premium', 'elegant', 'upscale', 'exclusive', 'sophisticated', 'high-end', 'couture'],
  fashion: ['apparel', 'clothing', 'boutique', 'streetwear', 'style'],
  minimal: ['minimalist', 'minimalism', 'clean', 'simple', 'quiet', 'understated'],
  portfolio: ['personal', 'resume', 'showcase', 'photographer', 'freelancer'],
  healthcare: ['health', 'medical', 'clinic', 'hospital', 'doctor', 'dental', 'pharma', 'patient', 'telehealth'],
  creative: ['agency', 'studio', 'design', 'artsy', 'artistic', 'branding'],
  fintech: ['finance', 'bank', 'banking', 'payments', 'trading', 'invest', 'investing', 'crypto', 'wallet', 'money'],
  food: ['restaurant', 'cafe', 'coffee', 'bakery', 'recipe', 'kitchen', 'menu', 'delivery'],
  kids: ['children', 'child', 'school', 'education', 'learning', 'edtech', 'course', 'classroom'],
  travel: ['hotel', 'hospitality', 'tourism', 'resort', 'booking', 'airline', 'vacation', 'beach'],
  eco: ['sustainable', 'sustainability', 'green', 'organic', 'nature', 'climate', 'outdoor'],
  gaming: ['game', 'games', 'esports', 'arcade', 'stream', 'streaming'],
  wellness: ['yoga', 'meditation', 'calm', 'therapy', 'mental', 'spa', 'mindfulness'],
  ai: ['artificial', 'ml', 'machine', 'futuristic', 'future', 'llm', 'agent'],
  editorial: ['magazine', 'news', 'publication', 'journal', 'blog', 'newsletter', 'media'],
};

const COLOR_WORDS = {
  red: 25, crimson: 20, vermilion: 32, coral: 38, orange: 55, tangerine: 58, amber: 72, gold: 85, golden: 85,
  yellow: 98, lime: 125, green: 145, emerald: 158, mint: 165, teal: 190, turquoise: 195, cyan: 205, aqua: 205,
  sky: 235, blue: 255, azure: 245, cobalt: 262, navy: 262, indigo: 275, violet: 292, purple: 305, lavender: 300,
  plum: 330, magenta: 340, pink: 355, rose: 8, fuchsia: 335, burgundy: 15, terracotta: 40, olive: 115, sage: 140,
};

const MODIFIERS = [
  { id: 'dark', words: ['dark', 'night', 'midnight', 'black', 'moody', 'noir'], label: 'Dark surfaces' },
  { id: 'light', words: ['light', 'bright', 'airy', 'white'], label: 'Light surfaces' },
  { id: 'muted', words: ['muted', 'soft', 'pastel', 'calm', 'subtle', 'gentle', 'desaturated', 'earthy'], label: 'Softer saturation' },
  { id: 'vivid', words: ['vivid', 'vibrant', 'bold', 'neon', 'loud', 'electric', 'energetic', 'saturated'], label: 'Higher saturation' },
  { id: 'warm', words: ['warm', 'cozy', 'sunny', 'autumn'], label: 'Warmer hues' },
  { id: 'cool', words: ['cool', 'icy', 'winter', 'fresh'], label: 'Cooler hues' },
];

const tokenize = (text) => text.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter(Boolean);

function expandTerms(words) {
  const terms = new Set(words);
  Object.entries(SYNONYMS).forEach(([key, list]) => {
    if (words.includes(key) || list.some((w) => words.includes(w))) {
      terms.add(key);
      list.forEach((w) => terms.add(w));
    }
  });
  return terms;
}

function scoreEntry(entry, words, terms) {
  let score = 0;
  const matched = [];
  entry.tags.forEach((tag) => {
    if (words.includes(tag)) {
      score += 3;
      matched.push(tag);
    } else if (terms.has(tag)) {
      score += 2;
      matched.push(tag);
    } else if (tag.length > 4 && words.some((w) => w.length > 4 && (tag.startsWith(w) || w.startsWith(tag)))) {
      score += 1;
      matched.push(tag);
    }
  });
  return { score, matched };
}

function applyModifiers(palette, mods) {
  let out = palette;
  const isDark = deriveTokens(out).dark;
  const variants = paletteVariations(out);
  const pick = (id) => variants.find((v) => v.id === id)?.palette;
  if (mods.includes('dark') && !isDark) out = pick('dark-mode') || out;
  if (mods.includes('light') && isDark) out = pick('light-mode') || out;
  const brand = ['primary', 'secondary', 'accent'];
  const adjust = (fn) => {
    const colors = { ...out.colors };
    brand.forEach((k) => (colors[k] = { ...colors[k], hex: fn(colors[k].hex) }));
    out = { ...out, colors };
  };
  if (mods.includes('muted')) adjust((hex) => shiftOklch(hex, { c: 0.6 }));
  if (mods.includes('vivid')) adjust((hex) => shiftOklch(hex, { c: 1.3 }));
  if (mods.includes('warm')) adjust((hex) => shiftOklch(hex, { h: 12 }));
  if (mods.includes('cool')) adjust((hex) => shiftOklch(hex, { h: -12 }));
  return out;
}

/**
 * @param {string} brief
 * @param {{ count?: number }} options
 * @returns {{ brief: string, understood: { keywords: string[], modifiers: string[], colors: string[] }, suggestions: Array }}
 */
export function generateSuggestions(brief, { count = 3 } = {}) {
  const words = tokenize(brief);
  const terms = expandTerms(words);
  const mods = MODIFIERS.filter((m) => m.words.some((w) => words.includes(w)));
  const modIds = mods.map((m) => m.id);
  const colorWords = words.filter((w) => w in COLOR_WORDS);
  const rng = seededRandom(hashString(brief.toLowerCase().trim()));

  const ranked = PALETTE_LIBRARY.map((entry) => ({ entry, ...scoreEntry(entry, words, terms) }))
    .sort((a, b) => b.score - a.score || rng() - 0.5);

  const suggestions = [];

  // A palette built around an explicit color request comes first: it's the most literal answer.
  if (colorWords.length) {
    const word = colorWords[0];
    const dark = modIds.includes('dark');
    const vibrancy = modIds.includes('muted') ? 0.65 : modIds.includes('vivid') ? 1.25 : 1;
    const base = paletteFromHue(COLOR_WORDS[word], {
      dark,
      vibrancy,
      name: `${word[0].toUpperCase()}${word.slice(1)} Study`,
      source: 'ai',
    });
    suggestions.push({
      id: `color-${word}`,
      palette: base,
      matched: [word],
      rationale: `Built around ${word} as the primary hue, with harmonised secondary and accent colors and neutrals tinted toward the same hue so the palette feels like one family.`,
    });
  }

  for (const { entry, matched, score } of ranked) {
    if (suggestions.length >= count) break;
    if (score === 0 && suggestions.length > 0 && ranked[0].score > 0) continue;
    const palette = applyModifiers(createPalette({ name: entry.name, colors: entry.colors, source: 'ai' }), modIds);
    suggestions.push({ id: entry.id, palette: { ...palette, name: entry.name }, matched, rationale: entry.rationale });
  }

  // Fill with seeded generated palettes when the brief is too unusual to match enough entries.
  while (suggestions.length < count) {
    const hue = Math.floor(rng() * 360);
    suggestions.push({
      id: `generated-${suggestions.length}`,
      palette: paletteFromHue(hue, { dark: modIds.includes('dark'), name: 'Fresh Direction', source: 'ai' }),
      matched: [],
      rationale: 'An exploratory direction generated from your brief’s tone, for contrast with the closer matches.',
    });
  }

  return {
    brief,
    understood: { keywords: [...new Set(ranked.slice(0, 3).flatMap((r) => r.matched))].slice(0, 6), modifiers: mods.map((m) => m.label), colors: colorWords },
    suggestions: suggestions.slice(0, count),
  };
}
