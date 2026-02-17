import { useMemo } from 'react';

import { useColorScheme } from './use-color-scheme';

type ColorMode = 'light' | 'dark';

export function useComponentTokens<M extends Record<ColorMode, unknown>>(
  variantTokens: M,
): M[ColorMode] {
  const colorScheme = useColorScheme();

  return useMemo(() => {
    const mode: ColorMode = colorScheme === 'dark' ? 'dark' : 'light';
    return variantTokens[mode];
  }, [variantTokens, colorScheme]);
}
