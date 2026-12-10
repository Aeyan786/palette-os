/**
 * Auth service — MOCK implementation (no backend, no real credentials).
 *
 * The public API mirrors what the Supabase client offers so the swap is local to
 * this file:
 *   signInWithPassword  → supabase.auth.signInWithPassword
 *   signUp              → supabase.auth.signUp
 *   signOut             → supabase.auth.signOut
 *   requestPasswordReset→ supabase.auth.resetPasswordForEmail
 *   getSession/subscribe→ supabase.auth.getSession / onAuthStateChange
 *
 * Passwords are validated for shape only and are never stored.
 */
import { KEYS, latency, readJSON, removeKey, writeJSON } from '@/lib/storage';

const listeners = new Set();
let cached; // undefined = not read yet

function emit() {
  cached = readJSON(KEYS.session, null);
  listeners.forEach((fn) => fn());
}

/** Snapshot for useSyncExternalStore — returns the same object until the session changes. */
export function getSession() {
  if (cached === undefined) cached = readJSON(KEYS.session, null);
  return cached;
}

export function subscribe(listener) {
  listeners.add(listener);
  const onStorage = (event) => {
    if (event.key === KEYS.session) emit();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export class AuthError extends Error {
  constructor(message, field) {
    super(message);
    this.field = field;
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(email) {
  if (!email?.trim()) return 'Enter your email address.';
  if (!EMAIL_RE.test(email.trim())) return 'That email address doesn’t look right.';
  return null;
}

export function validatePassword(password, { strict = false } = {}) {
  if (!password) return 'Enter your password.';
  if (strict && password.length < 8) return 'Use at least 8 characters.';
  return null;
}

/** 0–4 score used by the signup strength meter. */
export function passwordStrength(password = '') {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

// Brand pair only (coral / ink). The UI styles avatars itself; this is kept for API parity.
const AVATAR_COLORS = ['#db3520', '#111113'];

const PLANS = ['free', 'pro', 'enterprise'];

function makeUser({ email, name, plan }) {
  const clean = email.trim().toLowerCase();
  const users = readJSON(KEYS.users, {});
  const existing = users[clean];
  const user = existing || {
    id: `local-${Math.abs([...clean].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 7)).toString(36)}`,
    email: clean,
    name: name?.trim() || clean.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase()),
    avatarColor: AVATAR_COLORS[clean.length % AVATAR_COLORS.length],
    plan: 'free',
    createdAt: new Date().toISOString(),
  };
  if (name?.trim()) user.name = name.trim();
  if (PLANS.includes(plan)) user.plan = plan;
  users[clean] = user;
  writeJSON(KEYS.users, users);
  return user;
}

function startSession(user) {
  writeJSON(KEYS.session, { user, startedAt: new Date().toISOString(), mock: true });
  emit();
  return { user };
}

export async function signInWithPassword({ email, password }) {
  const emailError = validateEmail(email);
  if (emailError) throw new AuthError(emailError, 'email');
  const passwordError = validatePassword(password);
  if (passwordError) throw new AuthError(passwordError, 'password');
  await latency(650);
  return startSession(makeUser({ email }));
}

export async function signUp({ name, email, password, plan }) {
  if (!name?.trim()) throw new AuthError('Tell us what to call you.', 'name');
  const emailError = validateEmail(email);
  if (emailError) throw new AuthError(emailError, 'email');
  const passwordError = validatePassword(password, { strict: true });
  if (passwordError) throw new AuthError(passwordError, 'password');
  await latency(800);
  return startSession(makeUser({ email, name, plan }));
}

export async function signOut() {
  await latency(150);
  removeKey(KEYS.session);
  emit();
}

export async function requestPasswordReset(email) {
  const emailError = validateEmail(email);
  if (emailError) throw new AuthError(emailError, 'email');
  await latency(700);
  // Supabase: supabase.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/reset-password` })
  return { ok: true };
}
