'use client';

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import styles from './Toast.module.css';

const ToastContext = createContext(() => {});

/** Single-slot toast, matching the original landing page's pill notification. */
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const show = useCallback((message, { color, duration = 2400 } = {}) => {
    clearTimeout(timer.current);
    setToast({ message, color, key: Date.now() });
    timer.current = setTimeout(() => setToast((t) => (t ? { ...t, leaving: true } : t)), duration);
  }, []);

  const value = useMemo(() => show, [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className={`${styles.toast} ${toast && !toast.leaving ? styles.visible : ''}`} role="status" aria-live="polite">
        {toast && (
          <>
            <span className={styles.dot} style={toast.color ? { background: toast.color } : undefined} />
            <span key={toast.key}>{toast.message}</span>
          </>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
