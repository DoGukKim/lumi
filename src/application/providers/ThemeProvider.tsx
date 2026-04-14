import React from 'react';

import { useThemeStore } from '@/features/toggle-theme';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const isHydrated = useThemeStore((s) => s.isHydrated);

  if (!isHydrated) {
    return null;
  }

  return <>{children}</>;
}
