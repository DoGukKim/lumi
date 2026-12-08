import React, { useCallback, useMemo, useRef } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { semantics, useAppColorScheme, useSemanticColor } from '../../config';
import { AppText } from '../app-text/AppText';
import { BottomSheet } from '../bottom-sheet/BottomSheet';
import { Button } from '../button/Button';
import { WheelPicker } from '../wheel-picker/WheelPicker';
import type { TimePickerBottomSheetProps, TimePickerBottomSheetRef } from './types';

const PERIOD_ITEMS = ['오전', '오후'] as const;
const HOUR_ITEMS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'] as const;
const ITEM_HEIGHT = 50;

function to24Hour(periodIndex: number, hourIndex: number): number {
  const hour12 = hourIndex + 1;
  if (periodIndex === 0) {
    return hour12 === 12 ? 0 : hour12;
  }
  return hour12 === 12 ? 12 : hour12 + 12;
}

function fromHour24(hour24: number): { periodIndex: number; hourIndex: number } {
  if (hour24 === 0) {
    return { periodIndex: 0, hourIndex: 11 };
  }
  if (hour24 < 12) {
    return { periodIndex: 0, hourIndex: hour24 - 1 };
  }
  if (hour24 === 12) {
    return { periodIndex: 1, hourIndex: 11 };
  }
  return { periodIndex: 1, hourIndex: hour24 - 13 };
}

interface TimePickerContentProps {
  initialHour: number;
  onConfirm: (hour: number) => void;
}

// 시트를 열 때마다 새로 마운트되므로, 선택값 ref가 항상 휠에 표시된 initialHour에서 시작한다
function TimePickerContent({ initialHour, onConfirm }: TimePickerContentProps) {
  const colors = useSemanticColor();
  const isDark = useAppColorScheme() === 'dark';
  const initial = useMemo(() => fromHour24(initialHour), [initialHour]);

  const periodRef = useRef(initial.periodIndex);
  const hourRef = useRef(initial.hourIndex);

  const handlePeriodChange = useCallback((index: number) => {
    periodRef.current = index;
  }, []);

  const handleHourChange = useCallback((index: number) => {
    hourRef.current = index;
  }, []);

  const handleConfirm = useCallback(() => {
    onConfirm(to24Hour(periodRef.current, hourRef.current));
  }, [onConfirm]);

  const highlightBg = isDark ? colors.bg.base : colors.bg.surface;

  return (
    <View style={styles.content}>
      <View style={styles.pickerRow}>
        <View style={[styles.highlight, { top: ITEM_HEIGHT * 2, backgroundColor: highlightBg }]} />
        <WheelPicker
          items={PERIOD_ITEMS}
          selectedIndex={initial.periodIndex}
          onValueChange={handlePeriodChange}
          itemHeight={ITEM_HEIGHT}
        />

        <WheelPicker
          items={HOUR_ITEMS}
          selectedIndex={initial.hourIndex}
          onValueChange={handleHourChange}
          itemHeight={ITEM_HEIGHT}
          width={80}
        />

        <AppText typography="subtitle1" style={styles.hourSuffix}>
          시
        </AppText>
      </View>
      <Button display="block" size="xlarge" haptic={false} onPress={handleConfirm}>
        설정하기
      </Button>
    </View>
  );
}

export function TimePickerBottomSheet({
  ref,
  initialHour,
  onConfirm,
  onDismiss,
}: TimePickerBottomSheetProps & { ref?: React.RefObject<TimePickerBottomSheetRef | null> }) {
  const handleConfirm = useCallback(
    (hour24: number) => {
      const result = onConfirm(hour24);
      if (result === false) return;
      ref?.current?.dismiss();
    },
    [onConfirm, ref],
  );

  return (
    <BottomSheet
      ref={ref}
      onDismiss={onDismiss}
      enableContentPanningGesture={Platform.OS !== 'android' ? undefined : false}
    >
      <TimePickerContent initialHour={initialHour} onConfirm={handleConfirm} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: semantics.layout.screenPaddingHorizontal,
    paddingTop: semantics.spacing['xs'],
    paddingBottom: semantics.spacing['2xl'],
    gap: semantics.spacing.lg,
  },
  pickerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: semantics.spacing['xl'],
  },
  highlight: {
    position: 'absolute',
    left: semantics.spacing.lg,
    right: semantics.spacing.lg,
    height: ITEM_HEIGHT,
    borderRadius: semantics.radius.md,
  },
  hourSuffix: {},
});
