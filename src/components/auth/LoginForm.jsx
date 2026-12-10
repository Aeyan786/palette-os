'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useRef, useState } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { AuthHeader, Field, FormAlert, HandoffNotice, PasswordField, SubmitButton, safeNext } from './AuthForm';
import styles from './AuthForm.module.css';

export default function LoginForm() {
  const params = useSearchParams();
  const next = safeNext(params.get('next'));
  const router = useRouter();
  const { signIn, signOut, status, user } = useAuth();
  const [values, setValues] = useState({ email: params.get('email') || '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const query = params.toString();

  const update = (key) => (e) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    if (Object.keys(errors).length) setErrors({});
  };

  const submit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setErrors({});
    try {
      await signIn(values);
      router.replace(next);
    } catch (err) {
      setErrors({ [err.field || 'form']: err.message });
      ({ email: emailRef, password: passwordRef })[err.field]?.current?.focus();
      setLoading(false);
    }
  };

  return (
    <>
      <AuthHeader eyebrow="Welcome back" title="Sign in to the Studio">
        Pick up your palettes, previews and exports where you left them.
      </AuthHeader>

      {status === 'authenticated' && !loading && (
        <div className={styles.banner}>
          <span>
            You’re already signed in as <strong>{user.email}</strong>.
          </span>
          <div className={styles.bannerActions}>
            <Link href={next} className="btn btn-dark btn-sm">
              Continue to Studio
            </Link>
            <button type="button" className="btn btn-light btn-sm" onClick={signOut}>
              Sign out
            </button>
          </div>
        </div>
      )}

      <Suspense fallback={null}>
        <HandoffNotice />
      </Suspense>

      <form className={styles.form} onSubmit={submit} noValidate>
        <FormAlert>{errors.form}</FormAlert>
        <Field label="Email" type="email" name="email" autoComplete="email" placeholder="you@studio.com" value={values.email} onChange={update('email')} error={errors.email} inputRef={emailRef} autoFocus />
        <PasswordField
          name="password"
          autoComplete="current-password"
          placeholder="Your password"
          value={values.password}
          onChange={update('password')}
          error={errors.password}
          inputRef={passwordRef}
          action={
            <Link href={`/forgot-password${values.email ? `?email=${encodeURIComponent(values.email)}` : ''}`} className={styles.inlineLink}>
              Forgot password?
            </Link>
          }
        />
        <SubmitButton loading={loading} loadingText="Signing in…">
          Sign in
        </SubmitButton>
      </form>

      <p className={styles.switch}>
        New to Palette OS? <Link href={`/signup${query ? `?${query}` : ''}`}>Create a free account</Link>
      </p>
    </>
  );
}
