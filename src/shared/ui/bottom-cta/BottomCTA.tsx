import React, { forwardRef, useImperativeHandle } from 'react';
import {
  type NativeScrollEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { semantics } from '../../config';
import { useSemanticColor } from '../../hooks';
import { useScrollAwareVisibility } from '../../hooks/use-scroll-aware-visibility';

export interface BottomCTARef {
  onScroll: (event: { nativeEvent: NativeScrollEvent }) => void;
}

export interface BottomCTAProps {
  children: React.ReactNode;
  fixed?: boolean;
  background?: 'default' | 'none';
  topAccessory?: React.ReactNode;
  bottomAccessory?: React.ReactNode;
  fixedAboveKeyboard?: boolean;
  hideOnScroll?: boolean;
  hideOnScrollDistanceThreshold?: number;
  style?: StyleProp<ViewStyle>;
}

export const BottomCTA = forwardRef<BottomCTARef, BottomCTAProps>(function BottomCTA(
  {
    children,
    fixed = false,
    background = 'default',
    topAccessory,
    bottomAccessory,
    fixedAboveKeyboard = false,
    hideOnScroll = false,
    hideOnScrollDistanceThreshold = 1,
    style,
  },
  ref,
) {
  const colors = useSemanticColor();
  const insets = useSafeAreaInsets();
  const { height: keyboardHeight } = useReanimatedKeyboardAnimation();

  const { visibility, onScroll } = useScrollAwareVisibility({
    distanceThreshold: hideOnScrollDistanceThreshold,
  });

  useImperativeHandle(ref, () => ({ onScroll }), [onScroll]);

  const animatedStyle = useAnimatedStyle(() => {
    let translateY = 0;

    if (fixedAboveKeyboard) {
      translateY = keyboardHeight.value;
    }

    if (hideOnScroll) {
      const isKeyboardActive = keyboardHeight.value < 0;
      const scrollVisibility = isKeyboardActive ? 1 : visibility.value;
      const scrollTranslateY = interpolate(scrollVisibility, [0, 1], [100, 0]);

      return {
        opacity: scrollVisibility,
        transform: [{ translateY: translateY + scrollTranslateY }],
      };
    }

    return {
      opacity: 1,
      transform: [{ translateY }],
    };
  });

  const containerStyle: StyleProp<ViewStyle> = [
    styles.container,
    fixed && styles.fixed,
    fixed && { paddingBottom: Math.max(insets.bottom, semantics.safeArea.content.bottomMin) },
    {
      backgroundColor: background === 'default' ? colors.bg.base : 'transparent',
    },
    style,
  ];

  return (
    <Animated.View style={[containerStyle, animatedStyle]}>
      {topAccessory}
      <View style={styles.content}>{children}</View>
      {bottomAccessory}
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: semantics.spacing.lg,
    paddingVertical: semantics.spacing.sm,
  },
  fixed: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: semantics.zIndex.floating,
  },
  content: {
    width: '100%',
  },
});
