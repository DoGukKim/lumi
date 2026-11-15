import { semantics } from './tokens';
import { useAppColorScheme } from './useAppColorScheme';

export function useSemanticColor() {
  const colorScheme = useAppColorScheme();
  return semantics.color[colorScheme];
}
