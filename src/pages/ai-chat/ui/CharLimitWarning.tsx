import React from 'react';
import { StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { AppText, useSemanticColor } from '@/shared';

export function CharLimitWarning() {
  const colors = useSemanticColor();

  return (
    <Animated.View
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(200)}
      style={styles.container}
    >
      <AppText typography="caption" style={{ color: colors.feedback.warning }}>
        1000자 이내로 작성해 주세요
      </AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
});
