'use client';

import { PropsWithChildren } from 'react';
import { ThemeProvider, ResponsiveProvider } from '@/contexts';

export default function Providers({ children }: PropsWithChildren) {
  return (
    <ThemeProvider>
      <ResponsiveProvider>
        {children}
      </ResponsiveProvider>
    </ThemeProvider>
  );
}
