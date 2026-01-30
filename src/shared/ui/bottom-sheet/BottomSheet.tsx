import {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
  BottomSheetModal,
  type BottomSheetModalProps,
} from '@gorhom/bottom-sheet';
import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';

import { useSemanticColor } from '@/shared/hooks';

import { BottomSheetHandle } from './BottomSheetHandle';

/**
 * Props that we handle specially (not passed directly to BottomSheetModal)
 */
interface CustomBottomSheetProps {
  /** Whether the bottom sheet is open */
  isOpen: boolean;
  /** Callback when the bottom sheet is closed */
  onClose: () => void;
  /** Initial snap point index (default: 0) */
  initialSnapIndex?: number;
  /** Enable backdrop tap to dismiss (default: true) */
  enableBackdropDismiss?: boolean;
  /** Border radius for top corners (default: 24) */
  borderRadius?: number;
  /** Backdrop opacity (default: 0.5) */
  backdropOpacity?: number;
  /** Content container horizontal padding (default: 16) */
  contentPaddingHorizontal?: number;
  /** Content container bottom padding (default: 16) */
  contentPaddingBottom?: number;
  /** Custom content container style (merged with defaults) */
  contentContainerStyle?: StyleProp<ViewStyle>;
  /** Children content to render inside the bottom sheet */
  children: React.ReactNode;
}

/**
 * Combined props: custom props + library props (excluding ones we override)
 */
export interface BottomSheetProps
  extends
    CustomBottomSheetProps,
    Omit<
      BottomSheetModalProps,
      // Exclude props we handle specially
      'ref' | 'index' | 'onDismiss' | 'backdropComponent' | 'children'
    > {}

export function BottomSheet({
  isOpen,
  onClose,
  initialSnapIndex = 0,
  enableBackdropDismiss = true,
  borderRadius = 24,
  backdropOpacity = 0.5,
  contentPaddingHorizontal = 16,
  contentPaddingBottom = 16,
  contentContainerStyle,
  children,
  snapPoints: customSnapPoints,
  enableDynamicSizing = false,
  handleComponent = BottomSheetHandle,
  enableContentPanningGesture = false, // 콘텐츠 영역 드래그로 닫히지 않도록 기본값 false
  enableHandlePanningGesture = true, // 핸들(상단 바) 드래그로만 닫기 가능
  ...rest
}: BottomSheetProps) {
  const bottomSheetModalRef = useRef<BottomSheetModal>(null);
  const colors = useSemanticColor();

  const snapPoints = useMemo(
    () => customSnapPoints ?? ['30%', '50%', '80%', '100%'],
    [customSnapPoints],
  );

  useEffect(() => {
    if (isOpen) {
      bottomSheetModalRef.current?.present();
    } else {
      bottomSheetModalRef.current?.dismiss();
    }
  }, [isOpen]);

  const handleDismiss = useCallback(() => {
    onClose();
  }, [onClose]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        pressBehavior={enableBackdropDismiss ? 'close' : 'none'}
        opacity={backdropOpacity}
      />
    ),
    [enableBackdropDismiss, backdropOpacity],
  );

  const backgroundStyle = useMemo(
    () => [
      {
        backgroundColor: colors.bg.surface,
        borderTopLeftRadius: borderRadius,
        borderTopRightRadius: borderRadius,
      },
      rest.backgroundStyle,
    ],
    [colors.bg.surface, borderRadius, rest.backgroundStyle],
  );

  return (
    <BottomSheetModal
      ref={bottomSheetModalRef}
      {...rest}
      index={initialSnapIndex}
      snapPoints={enableDynamicSizing ? undefined : snapPoints}
      enableDynamicSizing={enableDynamicSizing}
      enableContentPanningGesture={enableContentPanningGesture}
      enableHandlePanningGesture={enableHandlePanningGesture}
      backgroundStyle={backgroundStyle}
      handleComponent={handleComponent}
      backdropComponent={renderBackdrop}
      onDismiss={handleDismiss}
      containerStyle={[
        {
          paddingHorizontal: contentPaddingHorizontal,
          paddingBottom: contentPaddingBottom,
        },
        contentContainerStyle,
      ]}
    >
      {children}
    </BottomSheetModal>
  );
}
