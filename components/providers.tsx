'use client';

import { SWRConfig } from 'swr';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SWRConfig value={{ shouldRetryOnError: false, keepPreviousData: true }}>
      <TooltipProvider delay={200}>
        {children}
        <Toaster theme="light" position="top-left" richColors closeButton />
      </TooltipProvider>
    </SWRConfig>
  );
}
