import { Suspense } from 'react';
import LoginForm from '@/components/auth/LoginForm';

export const metadata = { title: 'Sign in' };

// The form reads ?next=, ?email= and ?plan= from the URL, so it renders in the browser.
export default function LoginPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: 420 }} aria-busy="true" />}>
      <LoginForm />
    </Suspense>
  );
}
