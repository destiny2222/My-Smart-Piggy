import type { Metadata, Viewport } from 'next';
import { Instrument_Sans, Geist_Mono } from 'next/font/google';
import { Providers } from '@/components/providers';
import './globals.css';

const instrument = Instrument_Sans({ subsets: ['latin'], variable: '--font-instrument', display: 'swap' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  // Link previews need absolute image URLs. Unset, Next.js falls back to the Vercel domain or localhost.
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  openGraph: { type: 'website', siteName: 'Smart Piggy' },
  title: { default: 'Smart Piggy — Daily savings, shared streaks', template: '%s · Smart Piggy' },
  description:
    'Smart Piggy turns small daily deposits into a locked savings plan, with a daily Smart Streak, a partner who keeps you honest, and milestones worth chasing.',
  icons: { icon: [{ url: '/icon.svg', type: 'image/svg+xml' }] },
};

export const viewport: Viewport = { colorScheme: 'light', themeColor: '#0e6b4a' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${instrument.variable} ${geistMono.variable} bg-background`}>
      <body className="font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
