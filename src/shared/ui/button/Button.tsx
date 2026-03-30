import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { components, semantics } from '../../config';
import { generateHapticFeedback as triggerHaptic } from '../../lib/device';
import { Loading } from '../loading/Loading';
import { ButtonProps } from './types';
import { useButtonTokens } from './use-button-tokens';

export {
  type ButtonDisplay,
  type ButtonProps,
  type ButtonShape,
  type ButtonSize,
  type ButtonVariant,
} from './types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Button({
  children,
  variant = 'primary',
  size = 'large',
  shape,
  display = 'inline',
  loading = false,
  disabled = false,
  haptic = true,
  onPress,
  ...props
}: ButtonProps) {
  const scale = useSharedValue(1);
  const overlayOpacity = useSharedValue(0);

  const tokens = useButtonTokens(variant);

  const sizeTokens = components.button.size[size];
  const borderRadius = shape ? components.button.shape[shape] : sizeTokens.borderRadius;
  const isDisabled = disabled || loading;

  function handlePressIn() {
    if (disabled || loading) return;
    if (haptic) {
      triggerHaptic({ type: 'tap' });
    }
    scale.value = withTiming(0.98, { duration: 100 });
    overlayOpacity.value = withTiming(0.2, { duration: 100 });
  }

  function handlePressOut() {
    if (disabled || loading) return;
    scale.value = withTiming(1, { duration: 100 });
    overlayOpacity.value = withTiming(0, { duration: 100 });
  }

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: withTiming(isDisabled ? 0.3 : 1, { duration: 200 }),
  }));

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  const { style, ...rest } = props;

  const containerStyle = [
    styles.container,
    display === 'inline' ? styles.displayInline : styles.displayBlock,
    {
      height: sizeTokens.height,
      paddingHorizontal: sizeTokens.paddingHorizontal,
      borderRadius,
      backgroundColor: tokens.background,
      borderColor: tokens.border,
      borderWidth: 0,
    },
    style,
    animatedStyle,
  ];

  return (
    <AnimatedPressable
      onPress={isDisabled ? undefined : onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={containerStyle}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      {...rest}
    >
      {({ pressed: _pressed }) => (
        <>
          {loading ? (
            <Loading
              size="small"
              color={isDisabled ? tokens.textDisabled : tokens.text}
              accessibilityLabel="로딩 중"
            />
          ) : (
            <View style={styles.contentContainer}>{children}</View>
          )}

          {/* Press Action Overlay */}
          {!isDisabled && (
            <Animated.View
              pointerEvents="none"
              style={[
                StyleSheet.absoluteFill,
                {
                  backgroundColor: components.button.pressOverlay,
                  borderRadius,
                  zIndex: semantics.zIndex.localOverlay,
                },
                overlayStyle,
              ]}
            />
          )}
        </>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderStyle: 'solid',
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  displayInline: {
    alignSelf: 'flex-start',
  },
  displayBlock: {
    width: '100%',
    alignSelf: 'auto',
  },
});
