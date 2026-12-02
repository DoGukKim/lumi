import { type ReactNode } from 'react';
import {
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { type AnimatedStyle } from 'react-native-reanimated';

export interface UseBottomCTAOptions {
  fixed?: boolean;
  safeAreaBottom?: boolean;
  background?: 'default' | 'none';
  fixedAboveKeyboard?: boolean;
  hideOnScroll?: boolean;
  hideOnScrollDistanceThreshold?: number;
  showAfterDelay?: {
    animation: 'slide' | 'fade' | 'scale';
    delay: number;
  };
  style?: StyleProp<ViewStyle>;
  onLayout?: (event: LayoutChangeEvent) => void;
}

export interface UseBottomCTAReturn {
  animatedStyle: AnimatedStyle<ViewStyle>;
  containerStyle: StyleProp<ViewStyle>;
  handleLayout: (event: LayoutChangeEvent) => void;
  onScroll: (event: { nativeEvent: NativeScrollEvent }) => void;
}

export interface BottomCTARef {
  onScroll: (event: { nativeEvent: NativeScrollEvent }) => void;
}

export interface BottomCTAProps extends UseBottomCTAOptions {
  children: ReactNode;
  topAccessory?: ReactNode;
  bottomAccessory?: ReactNode;
}
