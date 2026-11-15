import { useColorScheme } from 'react-native';

/** 앱 토큰 맵이 사용하는 테마 키 */
export type AppColorScheme = 'light' | 'dark';

/**
 * 앱 전체의 테마 판정 단일 지점.
 * RN `useColorScheme`의 `unspecified`·null·undefined는 모두 light로 매핑한다.
 */
export function useAppColorScheme(): AppColorScheme {
  return useColorScheme() === 'dark' ? 'dark' : 'light';
}
