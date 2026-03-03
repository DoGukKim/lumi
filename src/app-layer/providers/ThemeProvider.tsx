import React from 'react';
import { useColorScheme as useNativeColorScheme } from 'react-native';

import { useThemeStore } from '@/features/theme-toggle';
import { ThemeContext } from '@/shared';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { userTheme, _hasHydrated } = useThemeStore();
  const systemColorScheme = useNativeColorScheme();

  if (!_hasHydrated) {
    return null;
  }

  const effectiveTheme = userTheme === 'system' ? (systemColorScheme ?? 'light') : userTheme;

  return <ThemeContext value={effectiveTheme}>{children}</ThemeContext>;
}
