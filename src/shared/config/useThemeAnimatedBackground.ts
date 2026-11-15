import { useEffect } from 'react';
import {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { ANIMATION, semantics } from './tokens';
import { useAppColorScheme } from './useAppColorScheme';

export function useThemeAnimatedBackground() {
  const isDark = useAppColorScheme() === 'dark';

  const progress = useSharedValue(isDark ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(isDark ? 1 : 0, { duration: ANIMATION.theme.duration });
  }, [isDark, progress]);

  const animatedBackgroundStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      progress.value,
      [0, 1],
      [semantics.color.light.bg.base, semantics.color.dark.bg.base],
    );
    return { backgroundColor };
  });

  return { animatedBackgroundStyle };
}
