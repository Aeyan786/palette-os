import { Suspense } from 'react';
import ForgotPasswordForm from '@/components/auth/ForgotPasswordForm';

export const metadata = { title: 'Reset password' };

// The form reads ?next=, ?email= and ?plan= from the URL, so it renders in the browser.
export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: 420 }} aria-busy="true" />}>
      <ForgotPasswordForm />
    </Suspense>
  );
}
