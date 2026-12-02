import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { components, semantics, useComponentTokens } from '../../config';
import { ANIMATION } from '../../config/tokens/interactions';
import { AppText } from '../app-text';

interface ToastProps {
  id: number;
  message: string;
  duration: number;
  onDismiss: (id: number) => void;
}

const ENTER_EASING = Easing.out(Easing.cubic);
const EXIT_EASING = Easing.in(Easing.cubic);

export function Toast({ id, message, duration, onDismiss }: ToastProps) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(30);
  const backgroundColor = useComponentTokens(components.toast.background);
  const textColor = useComponentTokens(components.toast.text);

  useEffect(() => {
    opacity.value = withTiming(1, {
      duration: ANIMATION.toast.enter.duration,
      easing: ENTER_EASING,
    });
    translateY.value = withTiming(0, {
      duration: ANIMATION.toast.enter.duration,
      easing: ENTER_EASING,
    });

    const timer = setTimeout(() => {
      opacity.value = withTiming(
        0,
        { duration: ANIMATION.toast.exit.duration, easing: EXIT_EASING },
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
    <Animated.View style={[styles.container, { backgroundColor }, animatedStyle]}>
      <AppText typography="body2" style={[styles.text, { color: textColor }]}>
        {message}
      </AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: components.toast.paddingHorizontal,
    paddingVertical: semantics.spacing.sm,
    borderRadius: semantics.radius.round,
    alignSelf: 'center',
    maxWidth: '85%',
  },
  text: {
    textAlign: 'center',
  },
});
