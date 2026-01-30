import { BottomSheetHandleProps } from '@gorhom/bottom-sheet';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useSemanticColor } from '@/shared/hooks';

import { AppText } from '../app-text';

/** BottomSheetHandle에 전달할 커스텀 props */
export interface BottomSheetHandleCustomProps {
  /** 핸들 아래에 표시할 타이틀 (드래그 영역에 포함됨) */
  title?: string;
}

/**
 * Custom drag handle indicator for BottomSheet
 * Displays a small pill-shaped handle at the top of the sheet
 * Optional title is included in the draggable area
 */
export function BottomSheetHandle(_props: BottomSheetHandleProps) {
  const colors = useSemanticColor();

  return (
    <View style={styles.container}>
      <View style={[styles.handle, { backgroundColor: colors.border.default }]} />
    </View>
  );
}

/**
 * 타이틀이 포함된 핸들 컴포넌트를 생성하는 팩토리 함수
 * 타이틀 영역도 드래그 가능한 영역에 포함됨
 */
export function createBottomSheetHandleWithTitle(title: string) {
  return function BottomSheetHandleWithTitle(_props: BottomSheetHandleProps) {
    const colors = useSemanticColor();

    return (
      <View style={styles.containerWithTitle}>
        <View style={[styles.handle, { backgroundColor: colors.border.default }]} />
        <AppText typography="h4" style={[styles.title, { color: colors.text.primary }]}>
          {title}
        </AppText>
      </View>
    );
  };
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 12,
    paddingBottom: 8,
    alignItems: 'center',
  },
  containerWithTitle: {
    paddingTop: 12,
    paddingBottom: 16,
    alignItems: 'center',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  title: {
    marginTop: 16,
    textAlign: 'center',
  },
});
