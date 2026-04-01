import { useMemo } from 'react';
import { useColorScheme } from 'react-native';

export type AppColorScheme = 'light' | 'dark';

interface AppColorSchemeResult {
  colorScheme: AppColorScheme;
  isDark: boolean;
  isLight: boolean;
}

export function useAppColorScheme(): AppColorSchemeResult {
  const scheme = useColorScheme();

  return useMemo(() => {
    const colorScheme: AppColorScheme = scheme === 'dark' ? 'dark' : 'light';
    const isDark = colorScheme === 'dark';

    return { colorScheme, isDark, isLight: !isDark };
  }, [scheme]);
}
