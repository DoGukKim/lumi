import { RotateCcw } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { FadeOut } from 'react-native-reanimated';

import { INTERRUPTED_MESSAGE } from '@/features/ai-chat/model';
import { useSemanticColor } from '@/shared/hooks';
import { AppText } from '@/shared/ui/app-text';

interface InterruptedMessageProps {
  onRetry: () => void;
  isLatest: boolean;
}

export function InterruptedMessage({ onRetry, isLatest }: InterruptedMessageProps) {
  const colors = useSemanticColor();

  if (!isLatest) return null;

  return (
    <Animated.View exiting={FadeOut.duration(200)} style={styles.container}>
      <AppText typography="caption" colorToken="muted">
        {INTERRUPTED_MESSAGE}
      </AppText>
      <Pressable onPress={onRetry} hitSlop={8} style={styles.retryButton}>
        <RotateCcw size={14} color={colors.primary.main} />
        <AppText typography="caption" style={{ color: colors.primary.main }}>
          재시도
        </AppText>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 4,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 4,
  },
});
