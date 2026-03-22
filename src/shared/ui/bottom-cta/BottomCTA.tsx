import React, { forwardRef, useEffect, useImperativeHandle } from 'react';
import {
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { semantics } from '../../config';
import { ANIMATION } from '../../config/tokens/interactions';
import { SAFE_AREA_BOTTOM_MIN, useSemanticColor } from '../../hooks';
import { useScrollAwareVisibility } from '../../hooks/use-scroll-aware-visibility';

const ENTRANCE_EASING = Easing.out(Easing.cubic);

export interface BottomCTARef {
  onScroll: (event: { nativeEvent: NativeScrollEvent }) => void;
}

export interface BottomCTAProps {
  children: React.ReactNode;
  fixed?: boolean;
  safeAreaBottom?: boolean;
  background?: 'default' | 'none';
  topAccessory?: React.ReactNode;
  bottomAccessory?: React.ReactNode;
  fixedAboveKeyboard?: boolean;
  hideOnScroll?: boolean;
  hideOnScrollDistanceThreshold?: number;
  showAfterDelay?: {
    animation: 'slide' | 'fade' | 'scale';
    delay: number;
  };
  style?: StyleProp<ViewStyle>;
  onLayout?: (event: LayoutChangeEvent) => void;
}

export const BottomCTA = forwardRef<BottomCTARef, BottomCTAProps>(function BottomCTA(
  {
    children,
    fixed = false,
    safeAreaBottom = true,
    background = 'default',
    topAccessory,
    bottomAccessory,
    fixedAboveKeyboard = false,
    hideOnScroll = false,
    hideOnScrollDistanceThreshold = 1,
    showAfterDelay,
    style,
    onLayout,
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

  const measuredHeight = useSharedValue(200);

  function handleLayout(event: LayoutChangeEvent) {
    measuredHeight.value = event.nativeEvent.layout.height;
    onLayout?.(event);
  }

  const entranceAnimation = showAfterDelay?.animation;
  const entranceProgress = useSharedValue(showAfterDelay ? 0 : 1);

  useEffect(() => {
    if (showAfterDelay) {
      entranceProgress.value = withDelay(
        showAfterDelay.delay,
        withTiming(1, { duration: ANIMATION.entrance.duration, easing: ENTRANCE_EASING }),
      );
    }
  }, [entranceProgress, showAfterDelay]);

  const animatedStyle = useAnimatedStyle(() => {
    let translateY = 0;
    let opacity = 1;
    let scale = 1;

    // Entrance animation
    if (entranceAnimation === 'slide') {
      translateY += interpolate(entranceProgress.value, [0, 1], [measuredHeight.value, 0]);
    } else if (entranceAnimation === 'fade') {
      opacity *= entranceProgress.value;
    } else if (entranceAnimation === 'scale') {
      scale *= interpolate(entranceProgress.value, [0, 1], [0.85, 1]);
      opacity *= entranceProgress.value;
    }

    // Keyboard
    if (fixedAboveKeyboard) {
      translateY += keyboardHeight.value;
    }

    // Scroll hide
    if (hideOnScroll) {
      const isKeyboardActive = keyboardHeight.value < 0;
      const scrollVisibility = isKeyboardActive ? 1 : visibility.value;
      translateY += interpolate(scrollVisibility, [0, 1], [measuredHeight.value, 0]);
      opacity *= scrollVisibility;
    }

    return {
      opacity,
      transform: [{ translateY }, { scale }],
    };
  });

  const containerStyle: StyleProp<ViewStyle> = [
    styles.container,
    fixed && styles.fixed,
    safeAreaBottom && { paddingBottom: Math.max(insets.bottom, SAFE_AREA_BOTTOM_MIN) },
    {
      backgroundColor: background === 'default' ? colors.bg.base : 'transparent',
    },
    style,
  ];

  return (
    <Animated.View style={[containerStyle, animatedStyle]} onLayout={handleLayout}>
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
