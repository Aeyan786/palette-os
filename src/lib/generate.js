/**
 * Local palette generation: harmonious palettes from a hue, lock-aware shuffling,
 * and variations of an existing palette. Deterministic when given a seeded RNG,
 * so the mock AI engine can return stable results for the same brief.
 */
import { clamp, contrastRatio, fixContrast, hexToOklch, oklchToHex, shiftOklch } from './color';
import { createPalette, deriveTokens, ROLE_KEYS } from './palette';

/** Small seeded PRNG (mulberry32). */
export function seededRandom(seed) {
  let a = typeof seed === 'number' ? seed : hashString(String(seed));
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const HARMONIES = [
  { name: 'complementary', secondary: 180, accent: 35 },
  { name: 'analogous', secondary: 38, accent: -42 },
  { name: 'triadic', secondary: 120, accent: 240 },
  { name: 'split', secondary: 150, accent: 210 },
];

/** Builds a complete, readable palette around a hue. */
export function paletteFromHue(hue, { dark = false, vibrancy = 1, harmony = HARMONIES[0], name = 'Generated palette', source = 'random' } = {}) {
  const v = clamp(vibrancy, 0.4, 1.4);
  const neutralC = 0.012 * v;
  const colors = dark
    ? {
        background: oklchToHex({ l: 0.17, c: neutralC * 1.4, h: hue }),
        foreground: oklchToHex({ l: 0.95, c: neutralC, h: hue }),
        muted: oklchToHex({ l: 0.22, c: neutralC * 1.5, h: hue }),
        border: oklchToHex({ l: 0.31, c: neutralC * 1.6, h: hue }),
        primary: oklchToHex({ l: 0.7, c: 0.16 * v, h: hue }),
        secondary: oklchToHex({ l: 0.74, c: 0.12 * v, h: hue + harmony.secondary }),
        accent: oklchToHex({ l: 0.82, c: 0.15 * v, h: hue + harmony.accent }),
      }
    : {
        background: oklchToHex({ l: 0.985, c: neutralC * 0.6, h: hue }),
        foreground: oklchToHex({ l: 0.22, c: neutralC * 2.2, h: hue }),
        muted: oklchToHex({ l: 0.953, c: neutralC, h: hue }),
        border: oklchToHex({ l: 0.9, c: neutralC * 1.3, h: hue }),
        primary: oklchToHex({ l: 0.53, c: 0.19 * v, h: hue }),
        secondary: oklchToHex({ l: 0.6, c: 0.12 * v, h: hue + harmony.secondary }),
        accent: oklchToHex({ l: 0.78, c: 0.16 * v, h: hue + harmony.accent }),
      };
  return createPalette({ name, colors, source });
}

/**
 * Shuffle that respects locked roles. Hue follows a locked primary; light/dark mode
 * follows a locked background or the current palette.
 */
export function shufflePalette(current, locks = {}, rng = Math.random) {
  const c = current.colors;
  const dark = deriveTokens(current).dark;
  const hue = locks.primary ? hexToOklch(c.primary.hex).h : Math.floor(rng() * 360);
  const harmony = HARMONIES[Math.floor(rng() * HARMONIES.length)];
  const next = paletteFromHue(hue, { dark, vibrancy: 0.75 + rng() * 0.55, harmony, name: current.name, source: current.source });
  ROLE_KEYS.forEach((key) => {
    if (locks[key]) next.colors[key] = { ...c[key] };
  });
  next.id = current.id;
  next.softness = current.softness;
  return next;
}

/* ------------------------------------------------------------------ */
/* Variations                                                          */
/* ------------------------------------------------------------------ */

const BRAND = ['primary', 'secondary', 'accent'];

function mapRoles(palette, roles, fn) {
  const colors = {};
  ROLE_KEYS.forEach((k) => {
    colors[k] = { ...palette.colors[k], hex: roles.includes(k) ? fn(palette.colors[k].hex, k) : palette.colors[k].hex };
  });
  return colors;
}

function flipMode(palette) {
  const t = deriveTokens(palette);
  const toDark = !t.dark;
  const bgO = hexToOklch(palette.colors.background.hex);
  const fgO = hexToOklch(palette.colors.foreground.hex);
  const hue = bgO.c > 0.004 ? bgO.h : fgO.h;
  const nc = Math.min(Math.max(bgO.c, 0.008), 0.03);
  const neutrals = toDark
    ? { background: { l: 0.17, c: nc * 1.3 }, foreground: { l: 0.95, c: nc * 0.6 }, muted: { l: 0.22, c: nc * 1.4 }, border: { l: 0.31, c: nc * 1.5 } }
    : { background: { l: 0.985, c: nc * 0.5 }, foreground: { l: 0.2, c: nc * 1.6 }, muted: { l: 0.953, c: nc }, border: { l: 0.9, c: nc * 1.2 } };
  const colors = { ...palette.colors };
  Object.entries(neutrals).forEach(([k, v]) => {
    colors[k] = { ...colors[k], hex: oklchToHex({ ...v, h: hue }) };
  });
  // keep brand colors legible on the new background
  BRAND.forEach((k) => {
    const o = hexToOklch(colors[k].hex);
    const l = toDark ? Math.max(o.l, k === 'accent' ? 0.78 : 0.68) : Math.min(o.l, k === 'accent' ? 0.8 : 0.58);
    colors[k] = { ...colors[k], hex: oklchToHex({ l, c: o.c, h: o.h }) };
  });
  return { colors, label: toDark ? 'Dark mode' : 'Light mode', description: toDark ? 'Neutrals inverted, brand colors lifted for dark surfaces.' : 'Neutrals inverted, brand colors deepened for light surfaces.' };
}

function highContrast(palette) {
  const t = deriveTokens(palette);
  const bg = t.solid.background;
  const colors = { ...palette.colors };
  const fix = (role, target) => {
    const fixed = fixContrast(t.solid[role], bg, target);
    if (fixed) colors[role] = { hex: fixed, alpha: 1 };
  };
  colors.foreground = { hex: t.dark ? '#f8f8fa' : '#0c0c10', alpha: 1 };
  fix('primary', 4.5);
  fix('accent', 3);
  fix('secondary', 3);
  fix('border', 3);
  return { colors, label: 'High contrast', description: 'Pushes every pairing past WCAG AA while keeping hues.' };
}

/** Returns a list of ready-to-apply variations of the given palette. */
export function paletteVariations(palette) {
  const p = palette;
  const primaryHue = hexToOklch(p.colors.primary.hex).h;
  const build = ({ colors, label, description }) => ({
    id: label.toLowerCase().replace(/\s+/g, '-'),
    label,
    description,
    palette: createPalette({ name: `${p.name} · ${label}`, colors, source: 'variation', softness: p.softness }),
  });

  return [
    build(flipMode(p)),
    build({ label: 'Muted', description: 'Brand chroma reduced ~45% for a calmer, editorial feel.', colors: mapRoles(p, BRAND, (hex) => shiftOklch(hex, { c: 0.55 })) }),
    build({ label: 'Vivid', description: 'Brand chroma boosted within the sRGB gamut.', colors: mapRoles(p, BRAND, (hex) => shiftOklch(hex, { c: 1.4 })) }),
    build({ label: 'Warmer', description: 'All hues nudged toward red/orange.', colors: mapRoles(p, ROLE_KEYS, (hex) => shiftOklch(hex, { h: hueToward(hex, 45, 22) })) }),
    build({ label: 'Cooler', description: 'All hues nudged toward blue.', colors: mapRoles(p, ROLE_KEYS, (hex) => shiftOklch(hex, { h: hueToward(hex, 250, 22) })) }),
    build({
      label: 'Complementary',
      description: 'Secondary and accent rebuilt opposite the primary hue.',
      colors: mapRoles(p, ['secondary', 'accent'], (hex, k) => {
        const o = hexToOklch(hex);
        return oklchToHex({ l: o.l, c: Math.max(o.c, 0.1), h: primaryHue + (k === 'secondary' ? 180 : 200) });
      }),
    }),
    build({
      label: 'Monochrome',
      description: 'Every role derived from the primary hue at different lightness.',
      colors: mapRoles(p, ['secondary', 'accent', 'border', 'muted', 'background', 'foreground'], (hex) => {
        const o = hexToOklch(hex);
        return oklchToHex({ l: o.l, c: o.c < 0.04 ? o.c : Math.max(0.06, o.c * 0.8), h: primaryHue });
      }),
    }),
    build(highContrast(p)),
  ];
}

/** Hue delta that moves `hex` toward `target` hue by at most `amount` degrees. */
function hueToward(hex, target, amount) {
  const { h, c } = hexToOklch(hex);
  if (c < 0.02) return 0;
  const diff = ((target - h + 540) % 360) - 180;
  return Math.sign(diff) * Math.min(Math.abs(diff), amount);
}

/** True if any pair fails AA — used to label generated results honestly. */
export function passesCoreContrast(palette) {
  const t = deriveTokens(palette);
  return contrastRatio(t.solid.foreground, t.solid.background) >= 4.5 && contrastRatio(t.onPrimary, t.solid.primary) >= 4.5;
}
