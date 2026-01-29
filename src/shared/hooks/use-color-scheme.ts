import { useContext } from 'react';
import { useColorScheme as useNativeColorScheme } from 'react-native';

import { ThemeContext } from '@/app-layer/providers/ThemeProvider';

/**
 * Returns the current active color scheme ('light' or 'dark').
 * Respects user preference if set via ThemeContext.
 */
export function useColorScheme() {
  const context = useContext(ThemeContext);
  const nativeColorScheme = useNativeColorScheme();

  if (context) {
    return context.theme;
  }

  return nativeColorScheme;
}
