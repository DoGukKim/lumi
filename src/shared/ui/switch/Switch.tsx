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

import { DISABLED_OPACITY, semantics } from '../../config';
import { generateHapticFeedback } from '../../lib/device';
import { SwitchVariant, useSwitchTokens } from './use-switch-tokens';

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
    pressScale.value = withTiming(0.9, { duration: 100 });
  };

  const handlePressOut = () => {
    if (disabled || !hasTouchEffect) return;
    pressScale.value = withTiming(1, { duration: 100 });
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
    // 0 -> OFF state
    // 1 -> ON state

    const size = interpolate(transition.value, [0, 1], [HANDLE_SIZE_OFF, HANDLE_SIZE_ON]);

    // Calculate position
    // OFF: left = PADDING_OFF (7px)
    // ON: left = TRACK_WIDTH - HANDLE_SIZE_ON - PADDING_ON (50 - 24 - 3 = 23px)

    // Start X (OFF): 7px
    // End X (ON): 23px

    const translateX = interpolate(
      transition.value,
      [0, 1],
      [PADDING_OFF, TRACK_WIDTH - HANDLE_SIZE_ON - PADDING_ON],
    );

    // Center vertically
    // OFF: 7px
    // ON: 3px
    const marginVertical = interpolate(transition.value, [0, 1], [PADDING_OFF, PADDING_ON]);

    return {
      width: size,
      height: size,
      transform: [{ translateX }, { scale: pressScale.value }],
      top: marginVertical, // simple way to vertical center since we know heights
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
    // Padding logic handled by absolute positioning of handle inside
  },
  handle: {
    position: 'absolute',
    // backgroundColor는 tokens.handle을 통해 동적으로 적용
    // borderRadius set in animated style
    // width/height set in animated style
    // top/left set in animated style

    // Shadow for better visibility (optional, looks like Toss has no shadow or very subtle?)
    // Checking Toss docs image: looks flat and clean. No strong shadow mentioned in "flat" design.
    // I will omit shadow to match flat design unless needed.
  },
  disabled: {
    opacity: DISABLED_OPACITY,
  },
});
