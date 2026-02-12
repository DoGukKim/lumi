import { useHeaderHeight } from '@react-navigation/elements';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ScreenPaddingOptions {
  headerOffset?: number;
  topFallback?: number;
}

export function useScreenPadding({
  headerOffset = 10,
  topFallback = 70,
}: ScreenPaddingOptions = {}) {
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();

  const paddingTop = headerHeight > 0 ? headerHeight + headerOffset : insets.top + topFallback;

  return { paddingTop, insets };
}
