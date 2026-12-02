import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { LOADING_INTERVAL_MS, LOADING_MESSAGES } from '@/features/chat-ai';
import { semantics } from '@/shared/config';
import { AppText } from '@/shared/ui/app-text';

function shuffleArray(array: readonly string[]): string[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function LoadingIndicator() {
  const [initialShuffle] = useState(() => shuffleArray(LOADING_MESSAGES));
  const queueRef = useRef<string[]>(initialShuffle.slice(1));
  const [message, setMessage] = useState(initialShuffle[0]);
  const opacity = useSharedValue(1);

  const getNextMessage = useCallback(function getNextMessage(current: string): string {
    if (queueRef.current.length === 0) {
      const newQueue = shuffleArray(LOADING_MESSAGES);
      if (newQueue[0] === current) {
        [newQueue[0], newQueue[newQueue.length - 1]] = [newQueue[newQueue.length - 1], newQueue[0]];
      }
      queueRef.current = newQueue;
    }
    return queueRef.current.shift()!;
  }, []);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(withTiming(0.4, { duration: 800 }), withTiming(1, { duration: 800 })),
      -1,
      true,
    );
  }, [opacity]);

  useEffect(() => {
    const timer = setInterval(() => {
      setMessage((prev) => getNextMessage(prev));
    }, LOADING_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [getNextMessage]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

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
    paddingVertical: semantics.spacing.xs,
  },
});
