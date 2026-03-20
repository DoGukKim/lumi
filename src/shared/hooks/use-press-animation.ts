import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { ANIMATION, PRESS_SCALE } from '../config/tokens/interactions';

interface UsePressAnimationOptions {
  scale?: number;
  duration?: number;
}

export function usePressAnimation(options?: UsePressAnimationOptions) {
  const targetScale = options?.scale ?? PRESS_SCALE;
  const duration = options?.duration ?? ANIMATION.press.duration;
  const scale = useSharedValue(1);

  function handlePressIn() {
    scale.value = withTiming(targetScale, { duration });
  }

  function handlePressOut() {
    scale.value = withTiming(1, { duration });
  }

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return { animatedStyle, handlePressIn, handlePressOut };
}
