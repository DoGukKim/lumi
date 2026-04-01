import { ReactNode } from 'react';
import { GestureResponderEvent, PressableProps, StyleProp, ViewStyle } from 'react-native';
import { SharedValue } from 'react-native-reanimated';

import { HapticType } from '../../lib/device';

export type ButtonVariant = 'primary' | 'dark';
export type ButtonSize = 'xlarge' | 'large' | 'medium' | 'small';
export type ButtonShape = 'pill' | 'square';
export type ButtonDisplay = 'inline' | 'block';

export interface UseButtonOptions {
  disabled?: boolean;
  loading?: boolean;
  haptic?: HapticType | false;
  onPress?: ((event: GestureResponderEvent) => void) | null;
}

export interface UseButtonReturn {
  isDisabled: boolean;
  isLoading: boolean;
  scale: SharedValue<number>;
  overlayOpacity: SharedValue<number>;
  handlePressIn: () => void;
  handlePressOut: () => void;
  handlePress: ((event: GestureResponderEvent) => void) | undefined;
  accessibilityState: { disabled: boolean; busy: boolean };
}

export interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
  display?: ButtonDisplay;
  loading?: boolean;
  disabled?: boolean;
  haptic?: HapticType | false;
  style?: StyleProp<ViewStyle>;
}
