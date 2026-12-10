'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useRef, useState } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { passwordStrength } from '@/lib/services/auth';
import { AuthHeader, Field, FormAlert, HandoffNotice, PasswordField, SubmitButton, safeNext } from './AuthForm';
import styles from './AuthForm.module.css';

const PLAN_NAMES = { pro: 'Pro', enterprise: 'Enterprise' };
// Brand colors only: coral while the password is weak, ink once it is good.
const STRENGTH = [
  { label: 'Too short', color: 'var(--brand-primary-text)' },
  { label: 'Weak', color: 'var(--brand-primary-text)' },
  { label: 'Fair', color: 'var(--brand-primary-text)' },
  { label: 'Good', color: 'var(--ink-secondary)' },
  { label: 'Strong', color: 'var(--brand-secondary)' },
];

export default function SignupForm() {
  const params = useSearchParams();
  const next = safeNext(params.get('next'));
  const plan = PLAN_NAMES[params.get('plan')] ? params.get('plan') : 'free';
  const router = useRouter();
  const { signUp } = useAuth();
  const [values, setValues] = useState({ name: '', email: params.get('email') || '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const score = values.password.length < 8 ? 0 : passwordStrength(values.password);
  const strength = STRENGTH[score];
  const loginQuery = new URLSearchParams({ ...(params.get('next') ? { next: params.get('next') } : {}), ...(values.email ? { email: values.email } : {}) }).toString();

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
      await signUp({ ...values, plan });
      router.replace(next);
    } catch (err) {
      setErrors({ [err.field || 'form']: err.message });
      ({ name: nameRef, email: emailRef, password: passwordRef })[err.field]?.current?.focus();
      setLoading(false);
    }
  };

  return (
    <>
      <AuthHeader eyebrow="Free account" title="Create your Studio">
        Save palettes, unlock AI suggestions and font pairings, and download production tokens.
      </AuthHeader>

      {plan !== 'free' && (
        <p className={styles.planTag}>
          <b>{PLAN_NAMES[plan]}</b> Plan selected. Billing isn’t connected in this preview.
        </p>
      )}

      <Suspense fallback={null}>
        <HandoffNotice />
      </Suspense>

      <form className={styles.form} onSubmit={submit} noValidate>
        <FormAlert>{errors.form}</FormAlert>
        <Field label="Name" name="name" autoComplete="name" placeholder="Ada Lovelace" value={values.name} onChange={update('name')} error={errors.name} inputRef={nameRef} autoFocus />
        <Field label="Work email" type="email" name="email" autoComplete="email" placeholder="you@studio.com" value={values.email} onChange={update('email')} error={errors.email} inputRef={emailRef} />
        <PasswordField
          name="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={values.password}
          onChange={update('password')}
          error={errors.password}
          inputRef={passwordRef}
          hint="Mix upper and lower case, a number and a symbol for a strong password."
        >
          {values.password && (
            <div className={styles.strength} aria-live="polite">
              <span className={styles.strengthBars} aria-hidden="true">
                {[1, 2, 3, 4].map((i) => (
                  <span key={i} style={i <= Math.max(score, 1) ? { background: strength.color } : undefined} />
                ))}
              </span>
              <span className={styles.strengthLabel} style={{ color: strength.color }}>
                {strength.label}
              </span>
            </div>
          )}
        </PasswordField>
        <SubmitButton loading={loading} loadingText="Creating your Studio…">
          Create free account
        </SubmitButton>
      </form>

      <p className={styles.switch}>
        Already have an account? <Link href={`/login${loginQuery ? `?${loginQuery}` : ''}`}>Sign in</Link>
      </p>
    </>
  );
}
