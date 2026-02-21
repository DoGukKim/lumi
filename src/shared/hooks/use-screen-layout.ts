import { useHeaderHeight } from '@react-navigation/elements';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { semantics } from '@/shared/config';

interface ScreenLayoutOptions {
  /** 헤더 높이에 추가되는 오프셋 (기본: semantics.safeArea.header.offset) */
  headerOffset?: number;
  /** 헤더가 없을 때 사용되는 상단 fallback 값 */
  topFallback?: number;
  /** 하단 safe area 이후 추가 간격 (기본: semantics.safeArea.content.bottomOffset) */
  bottomOffset?: number;
}

/**
 * 스크린 레이아웃에 필요한 safe area 기반 패딩을 계산하는 훅.
 *
 * - `paddingTop`: 네비게이션 헤더 높이 또는 safe area 기반 상단 패딩
 * - `paddingBottom`: `Math.max(insets.bottom, 최소값) + offset` 패턴으로 통일
 * - `insets`: 원본 safe area insets (특수한 경우 직접 사용 가능)
 */
export function useScreenLayout({
  headerOffset = semantics.safeArea.header.offset,
  topFallback = 70,
  bottomOffset = semantics.safeArea.content.bottomOffset,
}: ScreenLayoutOptions = {}) {
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();

  const paddingTop = headerHeight > 0 ? headerHeight + headerOffset : insets.top + topFallback;

  const paddingBottom =
    Math.max(insets.bottom, semantics.safeArea.content.bottomMin) + bottomOffset;

  return { paddingTop, paddingBottom, insets };
}
