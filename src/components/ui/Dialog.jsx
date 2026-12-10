'use client';

import { useEffect, useRef } from 'react';
import Icon from './Icon';
import styles from './Dialog.module.css';

/**
 * Accessible modal built on the native <dialog> element (focus trapping, Esc,
 * inert background and top-layer stacking come from the browser).
 */
export default function Dialog({ open, onClose, title, description, children, size = 'md', labelledBy, className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`${styles.dialog} ${styles[size]} ${className}`}
      aria-labelledby={labelledBy || 'dialog-title'}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose?.();
      }}
      onClick={(e) => {
        // click on the backdrop (the dialog element itself, outside the panel)
        if (e.target === ref.current) onClose?.();
      }}
    >
      {open && (
        <div className={styles.panel}>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Close dialog">
            <Icon name="x" size={16} />
          </button>
          {title && (
            <h2 id={labelledBy || 'dialog-title'} className={styles.title}>
              {title}
            </h2>
          )}
          {description && <p className={styles.description}>{description}</p>}
          {children}
        </div>
      )}
    </dialog>
  );
}
