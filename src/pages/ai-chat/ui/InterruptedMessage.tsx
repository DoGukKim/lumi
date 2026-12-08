import { RotateCcw } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { FadeOut } from 'react-native-reanimated';

import { HIT_SLOP_SM, semantics, useSemanticColor } from '@/shared/config';
import { AppText } from '@/shared/ui/app-text';

import { INTERRUPTED_MESSAGE } from '../model/constants';

interface InterruptedMessageProps {
  onRetry: () => void;
  isLatest: boolean;
}

export function InterruptedMessage({ onRetry, isLatest }: InterruptedMessageProps) {
  const colors = useSemanticColor();

  if (!isLatest) return null;

  return (
    <Animated.View exiting={FadeOut.duration(200)} style={styles.container}>
      <AppText typography="label" colorToken="muted">
        {INTERRUPTED_MESSAGE}
      </AppText>

      <Pressable onPress={onRetry} hitSlop={HIT_SLOP_SM} style={styles.retryButton}>
        <RotateCcw size={14} color={colors.primary.main} />
        <AppText typography="label" style={{ color: colors.primary.main }}>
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
    gap: semantics.spacing['2xs'],
    marginTop: semantics.spacing['lg'],
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: semantics.spacing['2xs'],
    padding: semantics.spacing['2xs'],
  },
});
