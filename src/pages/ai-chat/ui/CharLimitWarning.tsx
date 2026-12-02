import React from 'react';
import { StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { semantics, useSemanticColor } from '@/shared/config';
import { AppText } from '@/shared/ui/app-text';

interface CharLimitWarningProps {
  remaining: number;
  isOver: boolean;
}

export function CharLimitWarning({ remaining, isOver }: CharLimitWarningProps) {
  const colors = useSemanticColor();

  const label = isOver ? `${Math.abs(remaining)}자 초과했어요` : `${remaining}자 남았어요`;
  const color = isOver ? colors.feedback.error : colors.feedback.warning;

  return (
    <Animated.View
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(200)}
      style={styles.container}
    >
      <AppText typography="caption1" style={{ color }}>
        {label}
      </AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: semantics.spacing.md,
    paddingVertical: semantics.spacing['2xs'],
  },
});
