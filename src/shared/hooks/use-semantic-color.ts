import { darkTheme, lightTheme } from '@/shared/config/tokens/semantics';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';

/**
 * 시맨틱 토큰 기반으로 테마에 맞는 색상을 반환하는 훅
 * semantics.ts에 정의된 lightTheme/darkTheme 토큰을 사용합니다.
 *
 * @example
 * const colors = useSemanticColor();
 * <Text style={{ color: colors.text.primary }}>Hello</Text>
 */
export function useSemanticColor() {
  const theme = useColorScheme() ?? 'light';
  return theme === 'dark' ? darkTheme : lightTheme;
}

/**
 * 텍스트 색상 토큰 타입
 */
export type TextColorToken = keyof typeof lightTheme.text;
