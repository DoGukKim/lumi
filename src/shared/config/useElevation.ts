import { semantics } from './tokens';
import { useAppColorScheme } from './useAppColorScheme';

/** 현재 테마의 그림자(boxShadow) 토큰 */
export function useElevation() {
  const colorScheme = useAppColorScheme();
  return semantics.elevation[colorScheme];
}
