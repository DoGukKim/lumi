import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';

import { ANIMATION, components, DISABLED_OPACITY, semantics } from '../../config';
import { AppText } from '../app-text/AppText';
import { Loading } from '../loading/Loading';
import { ButtonProps } from './types';
import { useButton } from './useButton';
import { useButtonTokens } from './useButtonTokens';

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
  labelTypography,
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
    opacity: withTiming(isDisabled ? DISABLED_OPACITY : 1, {
      duration: ANIMATION.fade.duration,
    }),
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
            <View style={styles.contentContainer}>
              {typeof children === 'string' ? (
                <AppText
                  typography={labelTypography ?? sizeTokens.typography}
                  style={{ color: tokens.text }}
                >
                  {children}
                </AppText>
              ) : (
                children
              )}
            </View>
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
