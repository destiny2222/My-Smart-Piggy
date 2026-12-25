'use client';

import { SWRConfig } from 'swr';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SWRConfig value={{ shouldRetryOnError: false, keepPreviousData: true }}>
      <TooltipProvider delay={200}>
        {children}
        <Toaster
          theme="light"
          position="bottom-right"
          toastOptions={{
            classNames: {
              toast: 'rounded-xl border border-border bg-card text-card-foreground shadow-lg',
              description: 'text-muted-foreground',
            },
          }}
        />
      </TooltipProvider>
    </SWRConfig>
  );
}
