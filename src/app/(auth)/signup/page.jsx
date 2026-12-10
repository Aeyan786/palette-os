import { Suspense } from 'react';
import SignupForm from '@/components/auth/SignupForm';

export const metadata = { title: 'Create account' };

// The form reads ?next=, ?email= and ?plan= from the URL, so it renders in the browser.
export default function SignupPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: 420 }} aria-busy="true" />}>
      <SignupForm />
    </Suspense>
  );
}
