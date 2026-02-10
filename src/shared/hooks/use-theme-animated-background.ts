import {
  interpolateColor,
  useAnimatedStyle,
  useDerivedValue,
  withTiming,
} from 'react-native-reanimated';

import { semantics } from '@/shared/config';

import { useColorScheme } from './use-color-scheme';

export function useThemeAnimatedBackground() {
  const theme = useColorScheme();
  const isDark = theme === 'dark';

  const progress = useDerivedValue(() => {
    return withTiming(isDark ? 1 : 0, { duration: 300 });
  }, [isDark]);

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
