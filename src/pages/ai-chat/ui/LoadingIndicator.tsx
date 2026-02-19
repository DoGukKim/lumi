import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import {
  LOADING_MESSAGE_1,
  LOADING_MESSAGE_2,
  LOADING_PHASE_1_MS,
  LOADING_PHASE_2_MS,
} from '@/features/ai-chat/model';
import { AppText } from '@/shared/ui/app-text';

interface LoadingIndicatorProps {
  startTime: number;
}

export function LoadingIndicator({ startTime }: LoadingIndicatorProps) {
  const [message, setMessage] = useState(LOADING_MESSAGE_1);
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(withTiming(0.4, { duration: 800 }), withTiming(1, { duration: 800 })),
      -1,
      true,
    );
  }, [opacity]);

  useEffect(() => {
    const elapsed = Date.now() - startTime;

    const timer1Delay = Math.max(0, LOADING_PHASE_1_MS - elapsed);
    const timer2Delay = Math.max(0, LOADING_PHASE_2_MS - elapsed);

    const timer1 = setTimeout(() => setMessage(LOADING_MESSAGE_1), timer1Delay);
    const timer2 = setTimeout(() => setMessage(LOADING_MESSAGE_2), timer2Delay);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [startTime]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <AppText typography="body2" colorToken="muted">
        {message}
      </AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
});
