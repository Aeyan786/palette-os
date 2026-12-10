/**
 * Palette model shared by the landing playground, the Studio and the services layer.
 *
 * A palette is plain JSON so it can be stored as-is in localStorage today and in a
 * Supabase `palettes.colors` jsonb column later:
 *
 * {
 *   id: string | null,          // null until saved
 *   name: string,
 *   source: 'custom' | 'template' | 'ai' | 'variation' | 'random',
 *   colors: { [role]: { hex: '#rrggbb', alpha: 0–1 } },
 *   softness: 0.04–0.3,          // strength of soft tints (badges, selected rows…)
 *   typography: null | { id, name, heading: { family, fallback, weight, query }, body: {…} }
 *   createdAt?: ISO string, updatedAt?: ISO string
 * }
 */
import { findPairing, toTypography } from '@/data/fontPairings';
import {
  bestOn,
  clamp,
  composite,
  contrastRatio,
  hexToOklch,
  isLight,
  mix,
  normalizeHex,
  oklchToHex,
  rgbChannels,
  shiftOklch,
  toRgbaString,
} from './color';

export const ROLES = [
  { key: 'primary', label: 'Primary', hint: 'Main brand color: primary buttons, links, key highlights.' },
  { key: 'secondary', label: 'Secondary', hint: 'Supporting brand color: secondary actions and chart series.' },
  { key: 'background', label: 'Background', hint: 'The page or app canvas everything sits on.' },
  { key: 'foreground', label: 'Foreground', hint: 'Body text, headings and icons.' },
  { key: 'accent', label: 'Accent', hint: 'Highlights, badges, notifications and interactive details.' },
  { key: 'border', label: 'Border', hint: 'Dividers, outlines and component boundaries.' },
  { key: 'muted', label: 'Muted', hint: 'Quiet surfaces: sidebars, table stripes, disabled states.' },
];

export const ROLE_KEYS = ROLES.map((r) => r.key);
export const DEFAULT_SOFTNESS = 0.12;

export const DEFAULT_COLORS = {
  primary: '#6d4cff',
  secondary: '#18b38a',
  background: '#f7f7fb',
  foreground: '#17152b',
  accent: '#ffb020',
  border: '#dedde8',
  muted: '#efeef5',
};

/** Accepts a pairing id or a stored typography object; unknown pairings become null. */
export function normalizeTypography(raw) {
  const id = typeof raw === 'string' ? raw : raw?.id;
  return id ? toTypography(findPairing(id)) : null;
}

/** Builds a full palette object from `{ role: '#hex' | { hex, alpha } }`. */
export function createPalette({ name = 'Untitled palette', colors = {}, source = 'custom', softness, id = null, typography = null } = {}) {
  const out = {};
  ROLE_KEYS.forEach((key) => {
    const raw = colors[key];
    const hex = normalizeHex(typeof raw === 'string' ? raw : raw?.hex) || DEFAULT_COLORS[key];
    const alpha = typeof raw === 'object' && raw !== null && Number.isFinite(raw.alpha) ? clamp(raw.alpha) : 1;
    out[key] = { hex, alpha };
  });
  return {
    id,
    name: String(name).slice(0, 60) || 'Untitled palette',
    source,
    colors: out,
    softness: Number.isFinite(softness) ? clamp(softness, 0.04, 0.3) : DEFAULT_SOFTNESS,
    typography: normalizeTypography(typography),
  };
}

/** Defensive normalisation for anything read from storage or the network. */
export function normalizePalette(raw) {
  if (!raw || typeof raw !== 'object') return createPalette();
  const p = createPalette({ name: raw.name, colors: raw.colors || {}, source: raw.source, softness: raw.softness, id: raw.id ?? null, typography: raw.typography });
  if (raw.createdAt) p.createdAt = raw.createdAt;
  if (raw.updatedAt) p.updatedAt = raw.updatedAt;
  if (raw.favorite) p.favorite = true;
  return p;
}

/** Identity used for "unsaved changes" detection (typography only counts once one is set). */
export const paletteSignature = (p) =>
  JSON.stringify([p.name, p.softness, ROLE_KEYS.map((k) => [p.colors[k].hex, p.colors[k].alpha]), ...(p.typography ? [p.typography.id] : [])]);

export const hexList = (p) => ROLE_KEYS.map((k) => p.colors[k].hex);

/* ------------------------------------------------------------------ */
/* Derived tokens                                                      */
/* ------------------------------------------------------------------ */

const hover = (hex, dark) => shiftOklch(hex, { l: dark ? 0.06 : -0.06 });
const active = (hex, dark) => shiftOklch(hex, { l: dark ? 0.1 : -0.11 });

function statusColor(hue, ref, dark) {
  const o = hexToOklch(ref);
  return oklchToHex({ l: dark ? 0.74 : clamp(o.l, 0.52, 0.62), c: clamp(o.c, 0.11, 0.17), h: hue });
}

/**
 * Resolves the palette into every value the previews need. Colors with alpha < 1
 * are kept as rgba for rendering; `solid` holds the color composited over the
 * background so contrast math stays honest.
 */
export function deriveTokens(palette) {
  const c = palette.colors;
  const bgSolid = composite(c.background.hex, c.background.alpha, '#ffffff');
  const solid = (role) => composite(c[role].hex, c[role].alpha, bgSolid);
  const dark = !isLight(bgSolid);

  const fgSolid = solid('foreground');
  const primarySolid = solid('primary');
  const secondarySolid = solid('secondary');
  const accentSolid = solid('accent');
  const mutedSolid = solid('muted');
  const borderSolid = solid('border');

  // secondary text: as quiet as possible while still passing AA on the background
  let mutedFg = mix(fgSolid, bgSolid, 0.42);
  for (let t = 0.42; t > 0 && contrastRatio(mutedFg, bgSolid) < 4.5; t -= 0.04) mutedFg = mix(fgSolid, bgSolid, t);

  const surface = dark ? mix(bgSolid, fgSolid, 0.045) : mix(bgSolid, '#ffffff', 0.65);

  return {
    dark,
    solid: { background: bgSolid, foreground: fgSolid, primary: primarySolid, secondary: secondarySolid, accent: accentSolid, muted: mutedSolid, border: borderSolid },
    onPrimary: bestOn(primarySolid),
    onSecondary: bestOn(secondarySolid),
    onAccent: bestOn(accentSolid),
    primaryHover: hover(primarySolid, dark),
    primaryActive: active(primarySolid, dark),
    secondaryHover: hover(secondarySolid, dark),
    accentHover: hover(accentSolid, dark),
    mutedForeground: mutedFg,
    surface,
    success: statusColor(150, primarySolid, dark),
    warning: statusColor(75, primarySolid, dark),
    danger: statusColor(25, primarySolid, dark),
  };
}

/**
 * CSS custom properties consumed by the preview components.
 * `spotlight` temporarily paints one role in a vivid marker color so users
 * can see exactly where that role is used.
 */
export function themeVars(palette, { spotlight = null } = {}) {
  const t = deriveTokens(palette);
  const c = palette.colors;
  const vars = {};

  ROLE_KEYS.forEach((key) => {
    let { hex, alpha } = c[key];
    if (spotlight === key) {
      hex = contrastRatio(t.solid.background, '#ff2bd6') > 2.2 ? '#ff2bd6' : '#00d68f';
      alpha = 1;
    }
    vars[`--${key}`] = toRgbaString(hex, alpha);
    vars[`--${key}-rgb`] = rgbChannels(hex);
    vars[`--${key}-alpha`] = String(alpha);
  });

  const spot = (role, value) => (spotlight === role ? vars[`--${role}`] : value);
  Object.assign(vars, {
    '--on-primary': t.onPrimary,
    '--on-secondary': t.onSecondary,
    '--on-accent': t.onAccent,
    '--primary-hover': spot('primary', t.primaryHover),
    '--primary-active': spot('primary', t.primaryActive),
    '--secondary-hover': spot('secondary', t.secondaryHover),
    '--accent-hover': spot('accent', t.accentHover),
    '--muted-foreground': spot('foreground', t.mutedForeground),
    '--surface': spot('background', t.surface),
    '--soft': String(palette.softness ?? DEFAULT_SOFTNESS),
    '--success': t.success,
    '--warning': t.warning,
    '--danger': t.danger,
    '--success-rgb': rgbChannels(t.success),
    '--warning-rgb': rgbChannels(t.warning),
    '--danger-rgb': rgbChannels(t.danger),
    colorScheme: t.dark ? 'dark' : 'light',
  });
  return vars;
}

/* ------------------------------------------------------------------ */
/* Contrast checks                                                     */
/* ------------------------------------------------------------------ */

/**
 * Pairings worth checking in any interface.
 * `fix.role` is the role whose OKLCH lightness gets adjusted to repair a failing pair,
 * measured against `fix.against` (the background is never the one that moves).
 * `advisory` checks are recommendations rather than hard WCAG text requirements.
 */
export function contrastChecks(palette) {
  const t = deriveTokens(palette);
  const s = t.solid;
  return [
    { id: 'body', label: 'Body text', usage: 'Foreground on background', fg: s.foreground, bg: s.background, min: 4.5, fix: { role: 'foreground', against: s.background } },
    { id: 'secondary-text', label: 'Secondary text', usage: 'Derived from foreground', fg: t.mutedForeground, bg: s.background, min: 4.5, fix: null },
    { id: 'button', label: 'Primary button', usage: 'Label on primary', fg: t.onPrimary, bg: s.primary, min: 4.5, fix: { role: 'primary', against: t.onPrimary } },
    { id: 'link', label: 'Links', usage: 'Primary as text', fg: s.primary, bg: s.background, min: 4.5, fix: { role: 'primary', against: s.background } },
    { id: 'secondary-button', label: 'Secondary button', usage: 'Label on secondary', fg: t.onSecondary, bg: s.secondary, min: 4.5, fix: { role: 'secondary', against: t.onSecondary } },
    { id: 'accent-badge', label: 'Accent badge', usage: 'Label on accent', fg: t.onAccent, bg: s.accent, min: 4.5, fix: { role: 'accent', against: t.onAccent } },
    { id: 'muted-text', label: 'Muted surface', usage: 'Text on muted', fg: s.foreground, bg: s.muted, min: 4.5, fix: { role: 'muted', against: s.foreground } },
    // WCAG 1.4.11: graphics and control boundaries need 3:1 when they carry meaning.
    { id: 'accent-graphic', label: 'Accent graphics', usage: 'Icons & chart marks', fg: s.accent, bg: s.background, min: 3, advisory: true, fix: { role: 'accent', against: s.background } },
    { id: 'border', label: 'Field outlines', usage: 'Border on background', fg: s.border, bg: s.background, min: 3, advisory: true, fix: { role: 'border', against: s.background } },
  ].map((check) => ({ ...check, ratio: contrastRatio(check.fg, check.bg) }));
}
