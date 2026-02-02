import * as Haptics from 'expo-haptics';
import React, { memo, ReactNode, useCallback, useMemo } from 'react';
import { ActivityIndicator, Pressable, PressableProps, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { components } from '../../config/tokens/components';
import { useColorScheme } from '../../hooks/use-color-scheme';

export type ButtonVariant = 'primary' | 'dark';
export type ButtonSize = 'xlarge' | 'large' | 'medium' | 'small';
export type ButtonShape = 'pill' | 'square';

export interface ButtonProps extends Omit<PressableProps, 'style'> {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  haptic?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const Button = memo(function Button({
  children,
  variant = 'primary',
  size = 'large', // Default to Large (was medium)
  shape,
  loading = false,
  disabled = false,
  fullWidth = false,
  haptic = true,
  onPress,
  hitSlop,
  ...props
}: ButtonProps) {
  const colorScheme = useColorScheme() || 'light';
  const scale = useSharedValue(1);
  const overlayOpacity = useSharedValue(0);

  const tokens = useMemo(() => {
    const buttonTokens = components.button;
    const mode = colorScheme === 'dark' ? 'dark' : 'light';

    switch (variant) {
      case 'dark':
        return buttonTokens.dark[mode];
      case 'primary':
      default:
        return buttonTokens.primary[mode];
    }
  }, [variant, colorScheme]);

  const sizeTokens = components.button.size[size];
  const borderRadius = shape ? components.button.shape[shape] : sizeTokens.borderRadius;
  const isDisabled = disabled || loading;

  const handlePressIn = useCallback(() => {
    if (disabled || loading) return;
    if (haptic) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    scale.value = withTiming(0.98, { duration: 100 });
    overlayOpacity.value = withTiming(0.2, { duration: 100 });
  }, [disabled, loading, haptic, scale, overlayOpacity]);

  const handlePressOut = useCallback(() => {
    if (disabled || loading) return;
    scale.value = withTiming(1, { duration: 100 });
    overlayOpacity.value = withTiming(0, { duration: 100 });
  }, [disabled, loading, scale, overlayOpacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  const containerStyle = useMemo(() => {
    const t = tokens;

    return [
      styles.container,
      {
        height: sizeTokens.height,
        paddingHorizontal: sizeTokens.paddingHorizontal,
        borderRadius,
        backgroundColor: isDisabled ? t.backgroundDisabled : t.background,
        borderColor: isDisabled ? t.borderDisabled || 'transparent' : t.border,
        borderWidth: 0,
        // opacity: 1, // Removed redundant style
        width: fullWidth ? '100%' : undefined,
        alignSelf: fullWidth ? 'auto' : ('flex-start' as const),
      },
      animatedStyle,
    ];
  }, [
    sizeTokens.height,
    sizeTokens.paddingHorizontal,
    borderRadius,
    isDisabled,
    tokens,
    fullWidth,
    animatedStyle,
  ]);

  return (
    <AnimatedPressable
      onPress={isDisabled ? undefined : onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={containerStyle}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      hitSlop={hitSlop}
      {...props}
    >
      {({ pressed }) => (
        <>
          {loading ? (
            <ActivityIndicator
              size="small"
              color={isDisabled ? tokens.textDisabled : tokens.text}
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
                  backgroundColor: '#000000',
                  borderRadius,
                  zIndex: 2,
                },
                overlayStyle,
              ]}
            />
          )}
        </>
      )}
    </AnimatedPressable>
  );
});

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
});
