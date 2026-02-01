import { semantics } from '@/shared/config';

import { useColorScheme } from './use-color-scheme';

export function useSemanticColor() {
  const theme = useColorScheme() ?? 'light';
  return theme === 'dark' ? semantics.color.dark : semantics.color.light;
}
