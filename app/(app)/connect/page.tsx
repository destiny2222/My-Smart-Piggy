import type { Metadata } from 'next';
import { ConnectView } from '@/components/views/connect-view';

export const metadata: Metadata = { title: 'Smart Connect' };

export default function Page() {
  return <ConnectView />;
}
