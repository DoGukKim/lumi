import React from 'react';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { semantics } from '../../config';
import { HIT_SLOP_MD, PRESS_SCALE } from '../../config/tokens/interactions';
import { useSemanticColor } from '../../hooks';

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
  const scale = useSharedValue(1);

  function handlePressIn() {
    scale.value = withTiming(PRESS_SCALE, { duration: 100 });
  }

  function handlePressOut() {
    scale.value = withTiming(1, { duration: 100 });
  }

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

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
              boxShadow: colors.shadow.card,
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
