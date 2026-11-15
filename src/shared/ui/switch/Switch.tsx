import React, { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { ANIMATION, DISABLED_OPACITY, semantics } from '../../config';
import { generateHapticFeedback } from '../../lib/device';
import { SwitchVariant, useSwitchTokens } from './useSwitchTokens';

interface SwitchProps {
  /**
   * 스위치의 켜짐/꺼짐 상태
   */
  checked: boolean;
  /**
   * 상태가 변경될 때 호출되는 콜백 함수
   */
  onChange?: (checked: boolean) => void;
  /**
   * 비활성화 여부
   */
  disabled?: boolean;
  /**
   * 터치 시 햅틱 효과 및 애니메이션 활성화 여부
   * @default true
   */
  hasTouchEffect?: boolean;
  /**
   * 스위치 스타일 변형
   * @default 'primary'
   */
  variant?: SwitchVariant;
}

const TRACK_WIDTH = 50;
const TRACK_HEIGHT = 30;
const HANDLE_SIZE_OFF = 16;
const HANDLE_SIZE_ON = 24;

const PADDING_OFF = 7;
const PADDING_ON = 3;

const HANDLE_PRESS_SCALE = 0.9;
const PRESS_TIMING = { duration: ANIMATION.press.duration };

export function Switch({
  checked,
  onChange,
  disabled = false,
  hasTouchEffect = true,
  variant = 'primary',
}: SwitchProps) {
  const tokens = useSwitchTokens(variant);
  const transition = useSharedValue(checked ? 1 : 0);
  const pressScale = useSharedValue(1);

  useEffect(() => {
    transition.value = withSpring(checked ? 1 : 0, {
      mass: 1,
      damping: 15,
      stiffness: 120,
      overshootClamping: false,
    });
  }, [checked, transition]);

  const handlePress = () => {
    if (disabled) return;

    if (hasTouchEffect) {
      generateHapticFeedback({ type: 'tap' });
    }

    onChange?.(!checked);
  };

  const handlePressIn = () => {
    if (disabled || !hasTouchEffect) return;
    pressScale.value = withTiming(HANDLE_PRESS_SCALE, PRESS_TIMING);
  };

  const handlePressOut = () => {
    if (disabled || !hasTouchEffect) return;
    pressScale.value = withTiming(1, PRESS_TIMING);
  };

  const animatedTrackStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      transition.value,
      [0, 1],
      [tokens.trackOff, tokens.trackOn],
    );

    return {
      backgroundColor,
    };
  });

  const animatedHandleStyle = useAnimatedStyle(() => {
    // transition 0 = 꺼짐, 1 = 켜짐
    const size = interpolate(transition.value, [0, 1], [HANDLE_SIZE_OFF, HANDLE_SIZE_ON]);

    const translateX = interpolate(
      transition.value,
      [0, 1],
      [PADDING_OFF, TRACK_WIDTH - HANDLE_SIZE_ON - PADDING_ON],
    );

    const marginVertical = interpolate(transition.value, [0, 1], [PADDING_OFF, PADDING_ON]);

    return {
      width: size,
      height: size,
      transform: [{ translateX }, { scale: pressScale.value }],
      top: marginVertical, // 핸들·트랙 높이가 고정이라 top 오프셋만으로 수직 중앙 정렬
      borderRadius: semantics.radius.round,
    };
  });

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      role="switch"
      aria-checked={checked}
      style={[styles.container, disabled && styles.disabled]}
    >
      <Animated.View style={[styles.track, animatedTrackStyle]}>
        <Animated.View
          style={[styles.handle, { backgroundColor: tokens.handle }, animatedHandleStyle]}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    justifyContent: 'center',
  },
  track: {
    width: '100%',
    height: '100%',
    borderRadius: semantics.radius.round,
  },
  handle: {
    position: 'absolute',
    // backgroundColor는 tokens.handle로, 나머지 크기·위치·radius는 animatedHandleStyle에서 동적으로 적용
  },
  disabled: {
    opacity: DISABLED_OPACITY,
  },
});
