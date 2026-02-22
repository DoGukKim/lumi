import { useHeaderHeight } from '@react-navigation/elements';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { semantics } from '@/shared/config';

import { IS_ANDROID } from './use-platform';

interface ScreenLayoutOptions {
  headerOffset?: number;
  bottomOffset?: number;
}

export function useScreenLayout({
  headerOffset,
  bottomOffset = IS_ANDROID ? semantics.safeArea.content.bottomOffset : 0,
}: ScreenLayoutOptions = {}) {
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();

  const paddingTop = (headerHeight > 0 ? headerHeight : insets.top) + (headerOffset ?? 0);

  const paddingBottom =
    Math.max(insets.bottom, semantics.safeArea.content.bottomMin) + bottomOffset;

  return { paddingTop, paddingBottom, insets };
}
