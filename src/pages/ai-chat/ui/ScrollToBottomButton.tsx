import { ArrowDown } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { semantics, useElevation, useSemanticColor } from '@/shared/config';

interface ScrollToBottomButtonProps {
  visible: boolean;
  onPress: () => void;
}

export function ScrollToBottomButton({ visible, onPress }: ScrollToBottomButtonProps) {
  const colors = useSemanticColor();
  const elevation = useElevation();

  if (!visible) return null;

  return (
    <Animated.View
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(200)}
      style={styles.container}
    >
      <Pressable
        onPress={onPress}
        style={[
          styles.button,
          { backgroundColor: colors.bg.surface, boxShadow: elevation.elevated },
        ]}
      >
        <ArrowDown size={18} color={colors.text.secondary} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: semantics.spacing.xs,
    alignSelf: 'center',
    zIndex: semantics.zIndex.floating,
  },
  button: {
    width: 36,
    height: 36,
    borderRadius: semantics.radius.round,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
