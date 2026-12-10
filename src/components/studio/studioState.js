/**
 * Studio editing state: the working palette plus undo/redo history.
 *
 * Each history entry stores the palette together with its `base` (the id and
 * signature it was last saved or opened as), so undoing across an "open palette"
 * also restores the correct saved/unsaved status.
 */
import { FEATURED_PALETTES } from '@/data/palettes';
import { createPalette, normalizePalette, normalizeTypography, paletteSignature, ROLE_KEYS } from '@/lib/palette';

const HISTORY_LIMIT = 100;
const COALESCE_MS = 700;

/** What the working copy is compared against: the version it was last saved or opened as. */
export const baseOf = (palette) => ({ id: palette.id ?? null, sig: paletteSignature(palette), palette });
const NO_BASE = { id: null, sig: '', palette: null };

export function starterPalette() {
  const entry = FEATURED_PALETTES[0];
  return createPalette({ name: entry.name, colors: entry.colors, source: 'template' });
}

function restoreBase(raw, palette) {
  if (!raw || typeof raw.sig !== 'string') return baseOf(palette);
  return { id: raw.id ?? null, sig: raw.sig, palette: raw.palette ? normalizePalette(raw.palette) : null };
}

/**
 * Lazy initial state: hand-off from a public page, else the autosaved draft,
 * else a starter palette. A hand-off never destroys the draft: it stays one undo away.
 * A fonts hand-off keeps the current palette and applies the pairing to it. A palette
 * hand-off clears the locks, which belonged to the draft's colors.
 */
export function initStudio({ handoff, workspace }) {
  const draft = workspace?.palette ? normalizePalette(workspace.palette) : null;
  const draftBase = draft ? restoreBase(workspace.base, draft) : null;
  const locks = workspace?.locks && typeof workspace.locks === 'object' ? workspace.locks : {};
  const fresh = { past: [], future: [], lastKey: null, lastAt: 0 };

  const typography = handoff?.intent === 'fonts' ? normalizeTypography(handoff.typography) : null;
  if (typography) {
    const current = draft ?? starterPalette();
    const currentBase = draftBase ?? baseOf(current);
    return { ...fresh, palette: { ...current, typography }, base: currentBase, locks, past: [{ palette: current, base: currentBase }] };
  }

  if (handoff?.palette) {
    const palette = normalizePalette({ ...handoff.palette, id: null });
    return { ...fresh, palette, base: baseOf(palette), locks: {}, past: draft ? [{ palette: draft, base: draftBase }] : [] };
  }
  if (draft) return { ...fresh, palette: draft, base: draftBase, locks };
  const palette = starterPalette();
  return { ...fresh, palette, base: baseOf(palette), locks };
}

export function studioReducer(state, action) {
  switch (action.type) {
    case 'set': {
      const next = typeof action.palette === 'function' ? action.palette(state.palette) : action.palette;
      if (!next || next === state.palette) return state;
      const now = Date.now();
      const coalesce = action.key && state.lastKey === action.key && now - state.lastAt < COALESCE_MS;
      return {
        ...state,
        palette: next,
        base: action.base ?? state.base,
        past: coalesce ? state.past : [...state.past, { palette: state.palette, base: state.base }].slice(-HISTORY_LIMIT),
        future: [],
        lastKey: action.key || null,
        lastAt: now,
      };
    }
    case 'undo': {
      if (!state.past.length) return state;
      const prev = state.past[state.past.length - 1];
      return {
        ...state,
        palette: prev.palette,
        base: prev.base,
        past: state.past.slice(0, -1),
        future: [{ palette: state.palette, base: state.base }, ...state.future],
        lastKey: null,
      };
    }
    case 'redo': {
      if (!state.future.length) return state;
      const [next, ...rest] = state.future;
      return {
        ...state,
        palette: next.palette,
        base: next.base,
        past: [...state.past, { palette: state.palette, base: state.base }],
        future: rest,
        lastKey: null,
      };
    }
    case 'saved': {
      // Stamp the stored id onto the working copy (and its history) without
      // discarding edits made while the save was in flight.
      const { stored, prevId } = action;
      const stamp = (p) => (p.id === prevId ? { ...p, id: stored.id, createdAt: stored.createdAt, updatedAt: stored.updatedAt } : p);
      const savedBase = baseOf(stored);
      const stampEntry = (e) => (e.palette.id === prevId ? { palette: stamp(e.palette), base: e.base.id === prevId ? { ...e.base, id: stored.id } : e.base } : e);
      return {
        ...state,
        palette: stamp(state.palette),
        base: savedBase,
        past: state.past.map(stampEntry),
        future: state.future.map(stampEntry),
        lastKey: null,
      };
    }
    case 'forget': {
      // A saved palette was deleted from the library: the working copy becomes unsaved.
      const strip = (p) => (p.id === action.id ? { ...p, id: null } : p);
      const stripEntry = (e) => ({ palette: strip(e.palette), base: e.base.id === action.id ? NO_BASE : e.base });
      return {
        ...state,
        palette: strip(state.palette),
        base: state.base.id === action.id ? NO_BASE : state.base,
        past: state.past.map(stripEntry),
        future: state.future.map(stripEntry),
      };
    }
    case 'lock':
      return { ...state, locks: { ...state.locks, [action.role]: !state.locks[action.role] } };
    case 'unlockAll':
      return { ...state, locks: {} };
    default:
      return state;
  }
}

/** 'saved' | 'unsaved' | 'new' */
export function saveStatus(state) {
  const { palette, base } = state;
  const clean = base && base.id === (palette.id ?? null) && base.sig === paletteSignature(palette);
  if (!clean) return 'unsaved';
  return palette.id ? 'saved' : 'new';
}

export const allLocked = (locks) => ROLE_KEYS.every((k) => locks[k]);
