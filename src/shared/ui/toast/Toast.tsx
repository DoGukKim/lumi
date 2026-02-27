import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  // runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { primitives, semantics } from '@/shared/config';

import { AppText } from '../app-text';

interface ToastProps {
  id: number;
  message: string;
  duration: number;
  onDismiss: (id: number) => void;
}

const ENTER_DURATION = 150;
const EXIT_DURATION = 250;
const ENTER_EASING = Easing.out(Easing.cubic);
const EXIT_EASING = Easing.in(Easing.cubic);

export function Toast({ id, message, duration, onDismiss }: ToastProps) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(30);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: ENTER_DURATION, easing: ENTER_EASING });
    translateY.value = withTiming(0, { duration: ENTER_DURATION, easing: ENTER_EASING });

    const timer = setTimeout(() => {
      opacity.value = withTiming(
        0,
        { duration: EXIT_DURATION, easing: EXIT_EASING },
        (finished) => {
          'worklet';
          if (finished) {
            scheduleOnRN(onDismiss, id);
          }
        },
      );
    }, duration);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <AppText typography="body2" style={styles.text}>
        {message}
      </AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: semantics.radius['2xl'],
    alignSelf: 'center',
    maxWidth: '85%',
  },
  text: {
    color: primitives.color.base.white,
    textAlign: 'center',
  },
});
