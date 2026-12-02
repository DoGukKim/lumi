import { ReactNode } from 'react';
import { GestureResponderEvent, PressableProps, StyleProp, ViewStyle } from 'react-native';
import { SharedValue } from 'react-native-reanimated';

import { type TypographyToken } from '../../config';
import { HapticType } from '../../lib/device';

export type ButtonVariant = 'primary' | 'secondary';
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
  /** 문자열이면 Button이 variant·size에 맞는 색과 타이포로 라벨을 그린다 */
  children: ReactNode;
  /** 문자열 라벨의 타이포그래피. 기본값은 size별 토큰 */
  labelTypography?: TypographyToken;
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
  display?: ButtonDisplay;
  loading?: boolean;
  disabled?: boolean;
  haptic?: HapticType | false;
  style?: StyleProp<ViewStyle>;
}
