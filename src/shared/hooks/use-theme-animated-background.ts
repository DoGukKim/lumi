import { useEffect } from 'react';
import {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { semantics } from '../config';
import { useColorScheme } from './use-color-scheme';

export function useThemeAnimatedBackground() {
  const theme = useColorScheme();
  const isDark = theme === 'dark';

  const progress = useSharedValue(isDark ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(isDark ? 1 : 0, { duration: 300 });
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
