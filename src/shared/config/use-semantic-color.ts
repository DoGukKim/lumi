import { useColorScheme } from 'react-native';

import { semantics } from './tokens';

export function useSemanticColor() {
  const theme = useColorScheme() ?? 'light';
  return theme === 'dark' ? semantics.color.dark : semantics.color.light;
}
