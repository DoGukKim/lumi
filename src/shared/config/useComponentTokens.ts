import { type AppColorScheme, useAppColorScheme } from './useAppColorScheme';

export function useComponentTokens<M extends Record<AppColorScheme, unknown>>(
  variantTokens: M,
): M['light'] | M['dark'] {
  const colorScheme = useAppColorScheme();
  return variantTokens[colorScheme];
}
