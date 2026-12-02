import React from 'react';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import { usePressAnimation } from '@/shared/lib/usePressAnimation';

import { semantics, useElevation, useSemanticColor } from '../../config';
import { HIT_SLOP_MD } from '../../config/tokens/interactions';

interface FloatingActionButtonProps {
  icon: (color: string) => React.ReactNode;
  onPress: () => void;
  positionStyle: StyleProp<ViewStyle>;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

export function FloatingActionButton({
  icon,
  onPress,
  positionStyle,
  size = 56,
  style,
}: FloatingActionButtonProps) {
  const colors = useSemanticColor();
  const elevation = useElevation();
  const { animatedStyle, handlePressIn, handlePressOut } = usePressAnimation();

  return (
    <Animated.View style={[positionStyle, style, animatedStyle]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        hitSlop={HIT_SLOP_MD}
      >
        <View
          style={[
            styles.circle,
            {
              width: size,
              height: size,
              borderRadius: semantics.radius.round,
              backgroundColor: colors.bg.surface,
              boxShadow: elevation.card,
            },
          ]}
        >
          {icon(colors.text.primary)}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
