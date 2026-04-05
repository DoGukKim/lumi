import React from 'react';

import { useThemeStore } from '@/features/theme-toggle';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const isHydrated = useThemeStore((s) => s.isHydrated);

  if (!isHydrated) {
    return null;
  }

  return <>{children}</>;
}
