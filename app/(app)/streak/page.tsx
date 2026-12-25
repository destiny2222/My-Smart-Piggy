import type { Metadata } from 'next';
import { StreakView } from '@/components/views/streak-view';

export const metadata: Metadata = { title: 'Smart Streak' };

export default function Page() {
  return <StreakView />;
}
