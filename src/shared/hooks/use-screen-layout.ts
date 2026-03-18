import { useHeaderHeight } from '@react-navigation/elements';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IS_ANDROID } from './use-platform';

export const SAFE_AREA_BOTTOM_MIN = 16;

const BOTTOM_OFFSET_ANDROID = 8;

interface ScreenLayoutOptions {
  headerOffset?: number;
  bottomOffset?: number;
}

export function useScreenLayout({
  headerOffset,
  bottomOffset = IS_ANDROID ? BOTTOM_OFFSET_ANDROID : 0,
}: ScreenLayoutOptions = {}) {
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();

  const paddingTop = (headerHeight > 0 ? headerHeight : insets.top) + (headerOffset ?? 0);

  const paddingBottom =
    Math.max(insets.bottom, SAFE_AREA_BOTTOM_MIN) + bottomOffset;

  return { paddingTop, paddingBottom, insets };
}
