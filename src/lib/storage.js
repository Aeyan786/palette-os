/** Safe wrappers around Web Storage (private mode, quota errors, SSR). */

const hasWindow = () => typeof window !== 'undefined';

export function readJSON(key, fallback = null, store = 'local') {
  if (!hasWindow()) return fallback;
  try {
    const raw = (store === 'session' ? window.sessionStorage : window.localStorage).getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key, value, store = 'local') {
  if (!hasWindow()) return;
  try {
    (store === 'session' ? window.sessionStorage : window.localStorage).setItem(key, JSON.stringify(value));
  } catch {
    // storage full or unavailable: the app keeps working in memory
  }
}

export function removeKey(key, store = 'local') {
  if (!hasWindow()) return;
  try {
    (store === 'session' ? window.sessionStorage : window.localStorage).removeItem(key);
  } catch {
    /* ignore */
  }
}

export const KEYS = {
  session: 'paletteos.session',
  users: 'paletteos.users',
  palettes: (userId) => `paletteos.palettes.${userId}`,
  workspace: (userId) => `paletteos.workspace.${userId}`,
  handoff: 'paletteos.handoff',
  studioPanel: 'paletteos.studio.panel',
};

/** Simulated network latency so loading states are exercised before a real backend exists. */
export const latency = (ms = 450) => new Promise((resolve) => setTimeout(resolve, ms));
