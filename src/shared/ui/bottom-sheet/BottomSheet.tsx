import {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import React, { useCallback } from 'react';

import { components, useComponentTokens } from '../../config';
import { BottomSheetHandle } from './BottomSheetHandle';
import type { BottomSheetProps, BottomSheetRef } from './types';

const containerTokens = components.bottomSheet.container;
const overlayTokens = components.bottomSheet.overlay;

export function BottomSheet({
  ref,
  children,
  snapPoints,
  enableDynamicSizing,
  maxDynamicContentSize,
  enablePanDownToClose = true,
  enableContentPanningGesture,
  enableHandlePanningGesture,
  keyboardBehavior,
  keyboardBlurBehavior,
  android_keyboardInputMode,
  backdropPressBehavior = 'close',
  handleComponent = BottomSheetHandle,
  topInset,
  bottomInset,
  style,
  backgroundStyle,
  onChange,
  onDismiss,
  onAnimate,
}: BottomSheetProps & { ref?: React.RefObject<BottomSheetRef | null> }) {
  const containerBg = useComponentTokens(containerTokens.backgroundColor);
  const overlayColor = useComponentTokens(overlayTokens.color);

  const resolvedEnableDynamicSizing = enableDynamicSizing ?? (snapPoints ? false : true);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        style={[props.style, { backgroundColor: overlayColor }]}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        pressBehavior={backdropPressBehavior}
      />
    ),
    [backdropPressBehavior, overlayColor],
  );

  return (
    <BottomSheetModal
      ref={ref}
      snapPoints={snapPoints}
      enableDynamicSizing={resolvedEnableDynamicSizing}
      maxDynamicContentSize={maxDynamicContentSize}
      enablePanDownToClose={enablePanDownToClose}
      enableContentPanningGesture={enableContentPanningGesture}
      enableHandlePanningGesture={enableHandlePanningGesture}
      keyboardBehavior={keyboardBehavior}
      keyboardBlurBehavior={keyboardBlurBehavior}
      android_keyboardInputMode={android_keyboardInputMode}
      topInset={topInset}
      bottomInset={bottomInset}
      style={style}
      backgroundStyle={[
        {
          backgroundColor: containerBg,
          borderRadius: containerTokens.borderRadius,
        },
        backgroundStyle,
      ]}
      handleComponent={handleComponent}
      backdropComponent={renderBackdrop}
      onChange={onChange}
      onDismiss={onDismiss}
      onAnimate={onAnimate}
    >
      <BottomSheetView>{children}</BottomSheetView>
    </BottomSheetModal>
  );
}
