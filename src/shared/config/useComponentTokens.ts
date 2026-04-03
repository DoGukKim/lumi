import { useMemo } from 'react';
import { useColorScheme } from 'react-native';

/** 앱 토큰 맵이 사용하는 테마 키 (RN `ColorSchemeName`의 `unspecified`는 별도 매핑) */
type AppColorScheme = 'light' | 'dark';

function resolveAppColorScheme(scheme: ReturnType<typeof useColorScheme>): AppColorScheme {
  return scheme === 'dark' ? 'dark' : 'light';
}

export function useComponentTokens<M extends Record<AppColorScheme, unknown>>(
  variantTokens: M,
): M['light'] | M['dark'] {
  const colorScheme = useColorScheme();
  const mode = resolveAppColorScheme(colorScheme);

  return useMemo(() => variantTokens[mode], [variantTokens, mode]);
}
