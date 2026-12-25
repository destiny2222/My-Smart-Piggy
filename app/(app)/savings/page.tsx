import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SavingsView } from '@/components/views/savings-view';

export const metadata: Metadata = { title: 'Savings' };

export default function Page() {
  return (
    <Suspense>
      <SavingsView />
    </Suspense>
  );
}
