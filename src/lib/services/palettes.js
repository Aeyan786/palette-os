/**
 * Palette repository — localStorage today, Supabase tomorrow.
 *
 * Planned table (Supabase):
 *   palettes(id uuid pk, user_id uuid fk auth.users, name text, colors jsonb,
 *            softness real, source text, favorite bool, created_at, updated_at)
 *   with RLS: user_id = auth.uid()
 *
 * Every function is async and takes the user id explicitly, matching how the
 * Supabase queries will be written.
 */
import { normalizePalette } from '@/lib/palette';
import { KEYS, latency, readJSON, writeJSON } from '@/lib/storage';

const readAll = (userId) => (readJSON(KEYS.palettes(userId), []) || []).map(normalizePalette);
const writeAll = (userId, list) => writeJSON(KEYS.palettes(userId), list);
const newId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export async function listPalettes(userId) {
  await latency(120);
  return readAll(userId).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
}

/** Insert or update. Returns the stored palette (with id and timestamps). */
export async function savePalette(userId, palette) {
  await latency(380);
  const list = readAll(userId);
  const now = new Date().toISOString();
  const idx = palette.id ? list.findIndex((p) => p.id === palette.id) : -1;
  const stored = {
    ...normalizePalette(palette),
    id: idx >= 0 ? palette.id : newId(),
    createdAt: idx >= 0 ? list[idx].createdAt : now,
    updatedAt: now,
    favorite: idx >= 0 ? Boolean(list[idx].favorite) : Boolean(palette.favorite),
  };
  if (idx >= 0) list[idx] = stored;
  else list.push(stored);
  writeAll(userId, list);
  return stored;
}

export async function deletePalette(userId, id) {
  await latency(160);
  writeAll(userId, readAll(userId).filter((p) => p.id !== id));
}

export async function setFavorite(userId, id, favorite) {
  const list = readAll(userId).map((p) => (p.id === id ? { ...p, favorite } : p));
  writeAll(userId, list);
  return list.find((p) => p.id === id);
}

/* ---- Working copy (unsaved draft) ---------------------------------------------
 * Kept separate from the library so a refresh never loses work. With Supabase this
 * can stay local (it's a per-device draft) or move to a `drafts` table.
 */
export function loadWorkspace(userId) {
  return readJSON(KEYS.workspace(userId), null);
}

export function saveWorkspace(userId, workspace) {
  writeJSON(KEYS.workspace(userId), workspace);
}

/* ---- Hand-off from the public pages (Colors, Templates, Fonts) -------------------
 * A guest's palette, or a font pairing to apply, survives the trip through
 * login/signup into the Studio. Fonts hand-offs carry `typography` and no palette.
 */
export function stashHandoff(palette, intent = 'edit', { typography = null } = {}) {
  writeJSON(KEYS.handoff, { palette: palette ?? null, typography, intent, at: Date.now() }, 'session');
}

/** Reads the pending hand-off without consuming it (used by the auth screens). */
export function peekHandoff() {
  const value = readJSON(KEYS.handoff, null, 'session');
  return value && Date.now() - value.at < 1000 * 60 * 60 ? value : null;
}

export function takeHandoff() {
  const value = readJSON(KEYS.handoff, null, 'session');
  if (value) writeJSON(KEYS.handoff, null, 'session');
  return value && Date.now() - value.at < 1000 * 60 * 60 ? value : null;
}
