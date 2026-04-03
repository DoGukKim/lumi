import { useEffect } from 'react';
import {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

interface FloatingAnimationOptions {
  displacement?: number;
  duration?: number;
}

export function useFloatingAnimation({
  displacement = -7,
  duration = 1300,
}: FloatingAnimationOptions = {}) {
  const floatY = useSharedValue(0);

  useEffect(() => {
    floatY.value = withRepeat(
      withTiming(displacement, {
        duration,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true,
    );
  }, [floatY, displacement, duration]);

  const floatingStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  return { floatingStyle };
}
