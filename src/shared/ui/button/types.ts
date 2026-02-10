import { ReactNode } from 'react';
import { PressableProps, StyleProp, ViewStyle } from 'react-native';

export type ButtonVariant = 'primary' | 'dark';
export type ButtonSize = 'xlarge' | 'large' | 'medium' | 'small';
export type ButtonShape = 'pill' | 'square';
export type ButtonDisplay = 'inline' | 'block' | 'full';

export interface ButtonProps extends Omit<PressableProps, 'style'> {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
  display?: ButtonDisplay;
  loading?: boolean;
  disabled?: boolean;
  haptic?: boolean;
  style?: StyleProp<ViewStyle>;
}
