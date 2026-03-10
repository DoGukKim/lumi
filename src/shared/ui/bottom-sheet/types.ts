import type {
  BottomSheetHandleProps,
  BottomSheetModal,
  BottomSheetModalProps,
} from '@gorhom/bottom-sheet';
import type React from 'react';
import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

export interface BottomSheetProps {
  children: ReactNode;
  snapPoints?: (string | number)[];
  enableDynamicSizing?: boolean;
  maxDynamicContentSize?: number;
  enablePanDownToClose?: boolean;
  enableContentPanningGesture?: boolean;
  enableHandlePanningGesture?: boolean;
  keyboardBehavior?: 'interactive' | 'extend' | 'fillParent';
  keyboardBlurBehavior?: 'none' | 'restore';
  android_keyboardInputMode?: 'adjustPan' | 'adjustResize';
  backdropPressBehavior?: 'none' | 'close' | 'collapse' | number;
  handleComponent?: React.FC<BottomSheetHandleProps> | null;
  topInset?: number;
  bottomInset?: number;
  style?: BottomSheetModalProps['style'];
  backgroundStyle?: StyleProp<Omit<ViewStyle, 'position' | 'top' | 'left' | 'bottom' | 'right'>>;
  onChange?: (index: number) => void;
  onDismiss?: () => void;
  onAnimate?: (fromIndex: number, toIndex: number) => void;
}

export type BottomSheetRef = React.ComponentRef<typeof BottomSheetModal>;
