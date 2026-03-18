import { RotateCcw } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { FadeOut } from 'react-native-reanimated';

import { INTERRUPTED_MESSAGE } from '@/features/ai-chat';
import { AppText, HIT_SLOP_SM, useSemanticColor } from '@/shared';

interface InterruptedMessageProps {
  onRetry: () => void;
  isLatest: boolean;
}

export function InterruptedMessage({ onRetry, isLatest }: InterruptedMessageProps) {
  const colors = useSemanticColor();

  if (!isLatest) return null;

  return (
    <Animated.View exiting={FadeOut.duration(200)} style={styles.container}>
      <AppText typography="labelLarge" colorToken="muted">
        {INTERRUPTED_MESSAGE}
      </AppText>

      <Pressable onPress={onRetry} hitSlop={HIT_SLOP_SM} style={styles.retryButton}>
        <RotateCcw size={14} color={colors.primary.main} />
        <AppText typography="labelLarge" style={{ color: colors.primary.main }}>
          재시도
        </AppText>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 4,
  },
});
