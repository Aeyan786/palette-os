'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useRef, useState } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import Icon from '@/components/ui/Icon';
import { AuthHeader, Field, SubmitButton } from './AuthForm';
import styles from './AuthForm.module.css';

export default function ForgotPasswordForm() {
  const params = useSearchParams();
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState(params.get('email') || '');
  const [error, setError] = useState(null);
  const [sentTo, setSentTo] = useState(null);
  const [loading, setLoading] = useState(false);
  const emailRef = useRef(null);

  const submit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      await requestPasswordReset(email);
      setSentTo(email.trim());
    } catch (err) {
      setError(err.message);
      emailRef.current?.focus();
    } finally {
      setLoading(false);
    }
  };

  if (sentTo) {
    return (
      <div className={styles.success} role="status">
        <span className={styles.successIcon}>
          <Icon name="mail" size={22} />
        </span>
        <AuthHeader title="Check your inbox">
          If an account exists for <strong>{sentTo}</strong>, a reset link is on its way. In this preview build no email is actually sent.
        </AuthHeader>
        <div className={styles.successActions}>
          <Link href={`/login?email=${encodeURIComponent(sentTo)}`} className="btn btn-dark">
            Back to sign in
          </Link>
          <button
            type="button"
            className="btn btn-light"
            onClick={() => {
              setSentTo(null);
              setEmail('');
            }}
          >
            Use a different email
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <AuthHeader eyebrow="Account recovery" title="Reset your password">
        Enter the email you signed up with and we’ll send you a link to choose a new password.
      </AuthHeader>
      <form className={styles.form} onSubmit={submit} noValidate>
        <Field
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@studio.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError(null);
          }}
          error={error}
          inputRef={emailRef}
          autoFocus
        />
        <SubmitButton loading={loading} loadingText="Sending link…">
          Send reset link
        </SubmitButton>
      </form>
      <p className={styles.switch}>
        Remembered it? <Link href={`/login${email ? `?email=${encodeURIComponent(email)}` : ''}`}>Back to sign in</Link>
      </p>
    </>
  );
}
