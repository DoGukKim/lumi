import React from 'react';

import { useThemeStore } from '@/shared/model/use-theme-store';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { _hasHydrated } = useThemeStore();

  if (!_hasHydrated) {
    return null;
  }

  return <>{children}</>;
}
