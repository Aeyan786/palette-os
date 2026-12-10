/**
 * Color math used across the landing page and the Studio.
 * Pure functions only — no DOM access — so they can run on the server,
 * in the browser, or later inside an API route / edge function.
 *
 * Conventions:
 *  - hex: '#rrggbb' lowercase
 *  - rgb: { r, g, b } in 0–255
 *  - hsl: { h: 0–360, s: 0–100, l: 0–100 }
 *  - hsv: { h: 0–360, s: 0–1, v: 0–1 }
 *  - oklch: { l: 0–1, c: 0–~0.37, h: 0–360 }
 */

export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const round = (value, digits = 0) => {
  const f = 10 ** digits;
  return Math.round(value * f) / f;
};

/* ------------------------------------------------------------------ */
/* HEX / RGB                                                          */
/* ------------------------------------------------------------------ */

/** Accepts '#abc', 'abc', '#aabbcc', 'aabbcc'. Returns '#aabbcc' or null. */
export function normalizeHex(input) {
  if (typeof input !== 'string') return null;
  let v = input.trim().replace(/^#/, '').toLowerCase();
  if (/^[0-9a-f]{3}$/.test(v)) v = v.split('').map((ch) => ch + ch).join('');
  if (!/^[0-9a-f]{6}$/.test(v)) return null;
  return `#${v}`;
}

export function hexToRgb(hex) {
  const clean = (normalizeHex(hex) || '#000000').slice(1);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

export function rgbToHex({ r, g, b }) {
  const h = (n) => Math.round(clamp(n, 0, 255)).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}

/** 'r g b' — handy for `rgb(var(--x-rgb) / 0.5)` in CSS. */
export function rgbChannels(hex) {
  const { r, g, b } = hexToRgb(hex);
  return `${r} ${g} ${b}`;
}

export function toRgbaString(hex, alpha = 1) {
  const { r, g, b } = hexToRgb(hex);
  return alpha >= 1 ? normalizeHex(hex) : `rgba(${r}, ${g}, ${b}, ${round(alpha, 3)})`;
}

/* ------------------------------------------------------------------ */
/* HSL / HSV                                                          */
/* ------------------------------------------------------------------ */

export function rgbToHsl({ r, g, b }) {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
  }
  return { h: round(h, 1), s: round(s * 100, 1), l: round(l * 100, 1) };
}

export function hslToRgb({ h, s, l }) {
  const sn = clamp(s / 100), ln = clamp(l / 100);
  const k = (n) => (n + h / 30) % 12;
  const a = sn * Math.min(ln, 1 - ln);
  const f = (n) => ln - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return { r: f(0) * 255, g: f(8) * 255, b: f(4) * 255 };
}

export function rgbToHsv({ r, g, b }) {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max === 0 ? 0 : d / max, v: max };
}

export function hsvToRgb({ h, s, v }) {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let rgb;
  if (h < 60) rgb = [c, x, 0];
  else if (h < 120) rgb = [x, c, 0];
  else if (h < 180) rgb = [0, c, x];
  else if (h < 240) rgb = [0, x, c];
  else if (h < 300) rgb = [x, 0, c];
  else rgb = [c, 0, x];
  return { r: (rgb[0] + m) * 255, g: (rgb[1] + m) * 255, b: (rgb[2] + m) * 255 };
}

/* ------------------------------------------------------------------ */
/* OKLab / OKLCH (Björn Ottosson)                                      */
/* ------------------------------------------------------------------ */

const toLinear = (c) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const fromLinear = (v) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

function rgbToOklab({ r, g, b }) {
  const lr = toLinear(r), lg = toLinear(g), lb = toLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

/** Returns linear-light rgb in 0–1 (may be out of gamut). */
function oklabToLinear({ L, a, b }) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

export function hexToOklch(hex) {
  const { L, a, b } = rgbToOklab(hexToRgb(hex));
  const c = Math.sqrt(a * a + b * b);
  let h = (Math.atan2(b, a) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l: L, c, h: c < 0.0001 ? 0 : h };
}

const inGamut = (lin) => lin.every((v) => v >= -0.0001 && v <= 1.0001);

/** OKLCH → hex, reducing chroma until the color fits in sRGB. */
export function oklchToHex({ l, c, h }) {
  const L = clamp(l, 0, 1);
  const hr = (((h % 360) + 360) % 360) * (Math.PI / 180);
  const toLin = (chroma) => oklabToLinear({ L, a: chroma * Math.cos(hr), b: chroma * Math.sin(hr) });
  let lin = toLin(Math.max(0, c));
  if (!inGamut(lin)) {
    let lo = 0, hi = Math.max(0, c);
    for (let i = 0; i < 18; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut(toLin(mid))) lo = mid;
      else hi = mid;
    }
    lin = toLin(lo);
  }
  return rgbToHex({ r: fromLinear(clamp(lin[0])), g: fromLinear(clamp(lin[1])), b: fromLinear(clamp(lin[2])) });
}

export function formatOklch(hex) {
  const { l, c, h } = hexToOklch(hex);
  return `oklch(${round(l * 100, 1)}% ${round(c, 3)} ${round(h, 1)})`;
}

/** Perceptual mix in OKLab. t = 0 → a, t = 1 → b. */
export function mix(hexA, hexB, t) {
  const A = rgbToOklab(hexToRgb(hexA));
  const B = rgbToOklab(hexToRgb(hexB));
  const lin = oklabToLinear({ L: A.L + (B.L - A.L) * t, a: A.a + (B.a - A.a) * t, b: A.b + (B.b - A.b) * t });
  return rgbToHex({ r: fromLinear(clamp(lin[0])), g: fromLinear(clamp(lin[1])), b: fromLinear(clamp(lin[2])) });
}

/** Alpha-composite a color over an opaque backdrop (sRGB, like the browser does). */
export function composite(hex, alpha, backdropHex) {
  if (alpha >= 1) return normalizeHex(hex);
  const f = hexToRgb(hex), b = hexToRgb(backdropHex);
  return rgbToHex({
    r: f.r * alpha + b.r * (1 - alpha),
    g: f.g * alpha + b.g * (1 - alpha),
    b: f.b * alpha + b.b * (1 - alpha),
  });
}

export function shiftOklch(hex, { l = 0, c = 1, h = 0 } = {}) {
  const o = hexToOklch(hex);
  return oklchToHex({ l: clamp(o.l + l), c: o.c * c, h: o.h + h });
}

/* ------------------------------------------------------------------ */
/* Contrast                                                            */
/* ------------------------------------------------------------------ */

export function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function contrastRatio(hexA, hexB) {
  const a = relativeLuminance(hexA), b = relativeLuminance(hexB);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export const isLight = (hex) => hexToOklch(hex).l > 0.62;

/** Picks whichever of the two candidates reads better on `bgHex`. */
export function bestOn(bgHex, light = '#ffffff', dark = '#111114') {
  return contrastRatio(bgHex, light) >= contrastRatio(bgHex, dark) ? light : dark;
}

/** WCAG 2.2 grading for normal text, large text and UI components. */
export function wcagGrade(ratio) {
  return {
    ratio,
    aaa: ratio >= 7,
    aa: ratio >= 4.5,
    aaLarge: ratio >= 3,
    label: ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA Large' : 'Fail',
  };
}

/**
 * APCA (Accessible Perceptual Contrast Algorithm) Lc value, 0.0.98G-4g constants.
 * Positive = dark text on light background, negative = light text on dark.
 */
export function apcaContrast(textHex, bgHex) {
  const Y = (hex) => {
    const { r, g, b } = hexToRgb(hex);
    return 0.2126729 * (r / 255) ** 2.4 + 0.7151522 * (g / 255) ** 2.4 + 0.072175 * (b / 255) ** 2.4;
  };
  const clampBlack = (y) => (y > 0.022 ? y : y + (0.022 - y) ** 1.414);
  const txt = clampBlack(Y(textHex));
  const bg = clampBlack(Y(bgHex));
  if (Math.abs(bg - txt) < 0.0005) return 0;
  if (bg > txt) {
    const sapc = (bg ** 0.56 - txt ** 0.57) * 1.14;
    return sapc < 0.1 ? 0 : (sapc - 0.027) * 100;
  }
  const sapc = (bg ** 0.65 - txt ** 0.62) * 1.14;
  return sapc > -0.1 ? 0 : (sapc + 0.027) * 100;
}

/**
 * Adjusts the OKLCH lightness of `fgHex` (keeping hue and chroma) until it reaches
 * `target` contrast against `bgHex`. Returns the closest passing color, or null.
 */
export function fixContrast(fgHex, bgHex, target = 4.5) {
  if (contrastRatio(fgHex, bgHex) >= target) return normalizeHex(fgHex);
  const o = hexToOklch(fgHex);
  const goDarker = relativeLuminance(bgHex) > 0.18;
  const candidate = (l) => oklchToHex({ l, c: o.c, h: o.h });
  // walk away from the background until it passes, then refine back toward the original
  let lo = o.l, hi = goDarker ? 0 : 1;
  if (contrastRatio(candidate(hi), bgHex) < target) {
    // try the other direction before giving up
    hi = goDarker ? 1 : 0;
    if (contrastRatio(candidate(hi), bgHex) < target) return null;
  }
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2;
    if (contrastRatio(candidate(mid), bgHex) >= target) hi = mid;
    else lo = mid;
  }
  return candidate(hi);
}

/* ------------------------------------------------------------------ */
/* Tonal scales                                                        */
/* ------------------------------------------------------------------ */

export const SCALE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const SCALE_L = [0.975, 0.94, 0.885, 0.81, 0.72, 0.63, 0.54, 0.46, 0.38, 0.3, 0.22];
const SCALE_C = [0.12, 0.28, 0.5, 0.75, 0.92, 1, 0.97, 0.88, 0.76, 0.62, 0.46];

/** Perceptually even 50–950 tint/shade scale in OKLCH. */
export function tonalScale(hex) {
  const { c, h } = hexToOklch(hex);
  const baseC = Math.max(c, 0.012);
  const base = normalizeHex(hex);
  const steps = SCALE_STEPS.map((step, i) => ({
    step,
    hex: oklchToHex({ l: SCALE_L[i], c: baseC * SCALE_C[i], h }),
  }));
  // mark the step perceptually closest to the source color
  const srcL = hexToOklch(base).l;
  let closest = 0;
  SCALE_L.forEach((l, i) => {
    if (Math.abs(l - srcL) < Math.abs(SCALE_L[closest] - srcL)) closest = i;
  });
  steps[closest] = { ...steps[closest], isBase: true };
  return steps;
}

/* ------------------------------------------------------------------ */
/* Formatting                                                          */
/* ------------------------------------------------------------------ */

export function formatRgb(hex, alpha = 1) {
  const { r, g, b } = hexToRgb(hex);
  return alpha < 1 ? `rgb(${r} ${g} ${b} / ${Math.round(alpha * 100)}%)` : `rgb(${r} ${g} ${b})`;
}

export function formatHsl(hex, alpha = 1) {
  const { h, s, l } = rgbToHsl(hexToRgb(hex));
  return alpha < 1 ? `hsl(${h} ${s}% ${l}% / ${Math.round(alpha * 100)}%)` : `hsl(${h} ${s}% ${l}%)`;
}

