'use client';

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from 'react';
import * as auth from '@/lib/services/auth';

const AuthContext = createContext(null);
const noopSubscribe = () => () => {};

/**
 * Exposes the (mock) session to the app. `status` is 'loading' until the client
 * has read storage, so gated routes never redirect on the server-rendered pass.
 */
export function AuthProvider({ children }) {
  const session = useSyncExternalStore(auth.subscribe, auth.getSession, () => null);
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);

  const signOut = useCallback(() => auth.signOut(), []);

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      status: !hydrated ? 'loading' : session ? 'authenticated' : 'unauthenticated',
      signIn: auth.signInWithPassword,
      signUp: auth.signUp,
      requestPasswordReset: auth.requestPasswordReset,
      signOut,
    }),
    [session, hydrated, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
