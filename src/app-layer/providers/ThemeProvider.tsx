import React from 'react';

import { useThemeStore } from '@/features/theme-toggle';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const hasHydrated = useThemeStore((s) => s._hasHydrated);

  if (!hasHydrated) {
    return null;
  }

  return <>{children}</>;
}
