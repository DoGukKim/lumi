import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';

import { semantics } from '@/shared/config';

import { AppText } from '../app-text';

interface ToastProps {
  message: string;
  duration: number;
  onDismiss: () => void;
}

export function Toast({ message, duration, onDismiss }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, duration);
    return () => clearTimeout(timer);
  }, [duration, onDismiss]);

  return (
    <Animated.View
      entering={SlideInDown.duration(300)}
      exiting={SlideOutDown.duration(250)}
      style={styles.container}
    >
      <AppText typography="caption" style={styles.text}>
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
    color: '#FFFFFF',
    textAlign: 'center',
  },
});
