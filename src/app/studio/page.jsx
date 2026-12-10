import { Suspense } from 'react';
import StudioApp from '@/components/studio/StudioApp';
import StudioLoading from '@/components/studio/StudioLoading';

export const metadata = { title: 'Studio' };

export default function StudioPage() {
  return (
    <Suspense fallback={<StudioLoading />}>
      <StudioApp />
    </Suspense>
  );
}
