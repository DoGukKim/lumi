import { BottomSheetBackdrop, BottomSheetBackdropProps } from '@gorhom/bottom-sheet';
import React from 'react';

interface BackdropProps extends BottomSheetBackdropProps {
  opacity?: number;
  enableDismiss?: boolean;
}

export function Backdrop({ opacity = 0.2, enableDismiss = true, ...props }: BackdropProps) {
  return (
    <BottomSheetBackdrop
      appearsOnIndex={0}
      disappearsOnIndex={-1}
      pressBehavior={enableDismiss ? 'close' : 'none'}
      opacity={opacity}
      {...props}
    />
  );
}
