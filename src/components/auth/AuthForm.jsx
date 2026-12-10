'use client';

import { use, useId, useState } from 'react';
import { browser } from 'react-dom';
import Icon from '@/components/ui/Icon';
import { ROLE_KEYS } from '@/lib/palette';
import { peekHandoff } from '@/lib/services/palettes';
import styles from './AuthForm.module.css';

/** Only same-origin paths are accepted as a post-auth redirect. */
export function safeNext(value, fallback = '/studio') {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : fallback;
}

export function AuthHeader({ eyebrow, title, children }) {
  return (
    <header className={styles.header}>
      {eyebrow && <span className="mini-pill-badge">{eyebrow}</span>}
      <h1 className={styles.title}>{title}</h1>
      {children && <p className={styles.lead}>{children}</p>}
    </header>
  );
}

export function Field({ label, error, hint, action, inputRef, className = '', ...input }) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className={`${styles.field} ${className}`}>
      <div className={styles.labelRow}>
        <label htmlFor={id}>{label}</label>
        {action}
      </div>
      <input id={id} ref={inputRef} className={styles.input} aria-invalid={Boolean(error)} aria-describedby={describedBy} {...input} />
      <FieldMessage id={id} error={error} hint={hint} />
    </div>
  );
}

export function PasswordField({ label = 'Password', error, hint, action, inputRef, children, ...input }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className={styles.field}>
      <div className={styles.labelRow}>
        <label htmlFor={id}>{label}</label>
        {action}
      </div>
      <div className={styles.passwordWrap}>
        <input id={id} ref={inputRef} type={visible ? 'text' : 'password'} className={styles.input} aria-invalid={Boolean(error)} aria-describedby={describedBy} {...input} />
        <button type="button" className={styles.reveal} onClick={() => setVisible((v) => !v)} aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible}>
          <Icon name="eye" size={16} />
          <span>{visible ? 'Hide' : 'Show'}</span>
        </button>
      </div>
      {children}
      <FieldMessage id={id} error={error} hint={hint} />
    </div>
  );
}

function FieldMessage({ id, error, hint }) {
  if (error) {
    return (
      <p id={`${id}-error`} className={styles.error} role="alert">
        <Icon name="alert" size={13} /> {error}
      </p>
    );
  }
  return hint ? (
    <p id={`${id}-hint`} className={styles.hint}>
      {hint}
    </p>
  ) : null;
}

export function SubmitButton({ loading, children, loadingText }) {
  return (
    <button type="submit" className={`btn btn-dark btn-lg ${styles.submit}`} disabled={loading} aria-busy={loading}>
      {loading ? (
        <>
          <span className="spinner" /> {loadingText}
        </>
      ) : (
        children
      )}
    </button>
  );
}

export function FormAlert({ children, tone = 'error' }) {
  if (!children) return null;
  return (
    <div className={`${styles.alert} ${tone === 'success' ? styles.alertSuccess : ''}`} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon name={tone === 'error' ? 'alert' : 'check'} size={15} />
      <span>{children}</span>
    </div>
  );
}

/**
 * Shows the palette a guest brought from the landing playground.
 * Reads sessionStorage, so it renders only in the browser (wrap in <Suspense>).
 */
export function HandoffNotice() {
  use(browser('The hand-off palette lives in sessionStorage.'));
  const [handoff] = useState(() => peekHandoff());
  if (!handoff?.palette?.colors && handoff?.typography?.name) {
    return (
      <div className={styles.handoff}>
        <span className={styles.handoffType} aria-hidden="true">
          Aa
        </span>
        <span>
          The <strong>{handoff.typography.name}</strong> pairing is applied in the Studio after you continue.
        </span>
      </div>
    );
  }
  if (!handoff?.palette?.colors) return null;
  const { palette } = handoff;
  return (
    <div className={styles.handoff}>
      <span className={styles.handoffStrip} aria-hidden="true">
        {ROLE_KEYS.map((role) => (
          <span key={role} style={{ background: palette.colors[role]?.hex }} />
        ))}
      </span>
      <span>
        <strong>{palette.name}</strong> opens in the Studio after you continue.
      </span>
    </div>
  );
}
