import { useEffect } from 'react';
import { type LayoutChangeEvent, type StyleProp, StyleSheet, type ViewStyle } from 'react-native';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SAFE_AREA_BOTTOM_MIN } from '@/shared/lib/use-screen-layout';
import { useScrollAwareVisibility } from '@/shared/lib/use-scroll-aware-visibility';

import { semantics, useSemanticColor } from '../../config';
import { ANIMATION } from '../../config/tokens/interactions';
import { type UseBottomCTAOptions, type UseBottomCTAReturn } from './types';

const ENTRANCE_EASING = Easing.out(Easing.cubic);

export function useBottomCTA({
  fixed = false,
  safeAreaBottom = true,
  background = 'default',
  fixedAboveKeyboard = false,
  hideOnScroll = false,
  hideOnScrollDistanceThreshold = 1,
  showAfterDelay,
  style,
  onLayout,
}: UseBottomCTAOptions = {}): UseBottomCTAReturn {
  const colors = useSemanticColor();
  const insets = useSafeAreaInsets();
  const { height: keyboardHeight } = useReanimatedKeyboardAnimation();

  const { visibility, onScroll } = useScrollAwareVisibility({
    distanceThreshold: hideOnScrollDistanceThreshold,
  });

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

    if (entranceAnimation === 'slide') {
      translateY += interpolate(entranceProgress.value, [0, 1], [measuredHeight.value, 0]);
    } else if (entranceAnimation === 'fade') {
      opacity *= entranceProgress.value;
    } else if (entranceAnimation === 'scale') {
      scale *= interpolate(entranceProgress.value, [0, 1], [0.85, 1]);
      opacity *= entranceProgress.value;
    }

    if (fixedAboveKeyboard) {
      translateY += keyboardHeight.value;
    }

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
    hookStyles.container,
    fixed && hookStyles.fixed,
    safeAreaBottom && { paddingBottom: Math.max(insets.bottom, SAFE_AREA_BOTTOM_MIN) },
    { backgroundColor: background === 'default' ? colors.bg.base : 'transparent' },
    style,
  ];

  return { animatedStyle, containerStyle, handleLayout, onScroll };
}

const hookStyles = StyleSheet.create({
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
});
