import type { BottomSheetRef } from '../bottom-sheet';

export interface TimePickerBottomSheetProps {
  initialHour: number;
  onConfirm: (hour: number) => boolean | void;
  onDismiss?: () => void;
}

export type TimePickerBottomSheetRef = BottomSheetRef;
