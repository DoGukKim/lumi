import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';

import { components, semantics } from '../../config';
import { Loading } from '../loading/Loading';
import { ButtonProps } from './types';
import { useButton } from './use-button';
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
  size = 'xlarge',
  shape,
  display = 'inline',
  loading = false,
  disabled = false,
  haptic = 'tap',
  onPress,
  ...props
}: ButtonProps) {
  const {
    isDisabled,
    isLoading,
    scale,
    overlayOpacity,
    handlePressIn,
    handlePressOut,
    handlePress,
    accessibilityState,
  } = useButton({ disabled, loading, haptic, onPress });

  const tokens = useButtonTokens(variant);

  const sizeTokens = components.button.size[size];
  const borderRadius = shape ? components.button.shape[shape] : sizeTokens.borderRadius;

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
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={containerStyle}
      accessibilityRole="button"
      accessibilityState={accessibilityState}
      {...rest}
    >
      {({ pressed: _pressed }) => (
        <>
          {isLoading ? (
            <Loading
              size="small"
              color={isDisabled ? tokens.textDisabled : tokens.text}
              accessibilityLabel="로딩 중"
            />
          ) : (
            <View style={styles.contentContainer}>{children}</View>
          )}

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
