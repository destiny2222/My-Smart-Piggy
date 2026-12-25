import type { Metadata } from 'next';
import { WelcomeForm } from '@/components/auth/welcome-form';

export const metadata: Metadata = { title: 'Finish your account' };

export default function Page() {
  return <WelcomeForm />;
}
