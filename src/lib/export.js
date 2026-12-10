/** Export formats for a palette: CSS variables, Tailwind v4 theme, JSON, design tokens. */
import { familyValue, googleFontsUrl } from '@/data/fontPairings';
import { formatHsl, formatOklch, hexToRgb, toRgbaString } from './color';
import { deriveTokens, ROLE_KEYS } from './palette';

const slug = (name) =>
  String(name || 'palette')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'palette';

const value = (palette, role) => toRgbaString(palette.colors[role].hex, palette.colors[role].alpha);

function derivedEntries(palette) {
  const t = deriveTokens(palette);
  return [
    ['primary-foreground', t.onPrimary],
    ['primary-hover', t.primaryHover],
    ['secondary-foreground', t.onSecondary],
    ['accent-foreground', t.onAccent],
    ['muted-foreground', t.mutedForeground],
    ['surface', t.surface],
    ['ring', toRgbaString(palette.colors.primary.hex, 0.4)],
  ];
}

/* ---- Typography: only emitted when a font pairing is applied ---- */
const headingWeight = (t) => t.heading.weight || 700;
const fontImport = (palette) => (palette.typography ? `@import url('${googleFontsUrl(palette.typography)}');\n` : '');

function fontEntries(palette) {
  const t = palette.typography;
  if (!t) return [];
  return [
    ['font-heading', familyValue(t.heading)],
    ['font-body', familyValue(t.body)],
    ['font-weight-heading', String(headingWeight(t))],
  ];
}

export function toCss(palette) {
  const lines = ROLE_KEYS.map((r) => `  --${r}: ${value(palette, r)};`);
  const derived = derivedEntries(palette).map(([k, v]) => `  --${k}: ${v};`);
  const fonts = fontEntries(palette).map(([k, v]) => `  --${k}: ${v};`);
  const sections = [lines.join('\n'), `  /* derived */\n${derived.join('\n')}`];
  if (fonts.length) sections.push(`  /* typography: ${palette.typography.name} */\n${fonts.join('\n')}`);
  return `/* ${palette.name} — generated with Palette OS */\n${fontImport(palette)}:root {\n${sections.join('\n\n')}\n}\n`;
}

export function toTailwind(palette) {
  const lines = ROLE_KEYS.map((r) => `  --color-${r}: ${value(palette, r)};`);
  const derived = derivedEntries(palette).map(([k, v]) => `  --color-${k}: ${v};`);
  // Tailwind v4 namespaces: --font-* gives font-heading / font-body, --font-weight-* gives font-heading (weight)
  const fonts = fontEntries(palette).map(([k, v]) => `  --${k}: ${v};`);
  const body = [...lines, ...derived, ...(fonts.length ? ['', ...fonts] : [])].join('\n');
  return `/* ${palette.name} — Tailwind CSS v4 theme */\n${fontImport(palette)}@import "tailwindcss";\n\n@theme {\n${body}\n}\n`;
}

export function toJson(palette) {
  const colors = {};
  ROLE_KEYS.forEach((r) => {
    const { hex, alpha } = palette.colors[r];
    const { r: red, g, b } = hexToRgb(hex);
    colors[r] = { hex, alpha, rgb: [red, g, b], hsl: formatHsl(hex), oklch: formatOklch(hex), css: toRgbaString(hex, alpha) };
  });
  const t = palette.typography;
  const typography = t
    ? {
        pairing: t.name,
        heading: { family: t.heading.family, fallback: t.heading.fallback, weight: headingWeight(t), css: familyValue(t.heading) },
        body: { family: t.body.family, fallback: t.body.fallback, css: familyValue(t.body) },
        googleFonts: googleFontsUrl(t),
      }
    : undefined;
  return `${JSON.stringify({ name: palette.name, generator: 'Palette OS', colors, derived: Object.fromEntries(derivedEntries(palette)), typography }, null, 2)}\n`;
}

/** W3C Design Tokens format — importable by Figma Tokens Studio and Style Dictionary. */
export function toDesignTokens(palette) {
  const tokens = {};
  ROLE_KEYS.forEach((r) => {
    tokens[r] = { $type: 'color', $value: value(palette, r) };
  });
  derivedEntries(palette).forEach(([k, v]) => {
    tokens[k] = { $type: 'color', $value: v };
  });
  const group = { color: tokens };
  const t = palette.typography;
  if (t) {
    group.font = {
      heading: { $type: 'fontFamily', $value: [t.heading.family, t.heading.fallback] },
      body: { $type: 'fontFamily', $value: [t.body.family, t.body.fallback] },
      'heading-weight': { $type: 'fontWeight', $value: headingWeight(t) },
    };
  }
  return `${JSON.stringify({ [slug(palette.name)]: group }, null, 2)}\n`;
}

export const EXPORT_FORMATS = [
  { id: 'css', label: 'CSS', ext: 'css', mime: 'text/css', build: toCss },
  { id: 'tailwind', label: 'Tailwind', ext: 'css', mime: 'text/css', build: toTailwind, suffix: '-tailwind' },
  { id: 'json', label: 'JSON', ext: 'json', mime: 'application/json', build: toJson },
  { id: 'tokens', label: 'Design Tokens', ext: 'tokens.json', mime: 'application/json', build: toDesignTokens },
];

export function downloadText(filename, text, mime = 'text/plain') {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportFilename(palette, format) {
  return `${slug(palette.name)}${format.suffix || ''}.${format.ext}`;
}

/** Plain-text summary for "Copy palette". */
export function toPlainList(palette) {
  const lines = ROLE_KEYS.map((r) => `${r.padEnd(11)} ${value(palette, r)}`);
  const t = palette.typography;
  if (t) lines.push(`${'heading'.padEnd(11)} ${familyValue(t.heading)}`, `${'body'.padEnd(11)} ${familyValue(t.body)}`);
  return lines.join('\n');
}

/** CSS a developer can paste for a font pairing on its own (Fonts page "Copy CSS"). */
export function pairingCss(pairing) {
  const t = { name: pairing.name, heading: pairing.heading, body: pairing.body };
  return [
    `/* ${pairing.name} pairing — Palette OS */`,
    `@import url('${googleFontsUrl(t)}');`,
    '',
    ':root {',
    `  --font-heading: ${familyValue(pairing.heading)};`,
    `  --font-body: ${familyValue(pairing.body)};`,
    '}',
    '',
    'body { font-family: var(--font-body); }',
    `h1, h2, h3 { font-family: var(--font-heading); font-weight: ${pairing.heading.weight || 700}; }`,
    '',
  ].join('\n');
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // fallback for non-secure contexts
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}
