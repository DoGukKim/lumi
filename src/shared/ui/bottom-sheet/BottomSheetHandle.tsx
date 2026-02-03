import { BottomSheetHandleProps } from '@gorhom/bottom-sheet';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useSemanticColor } from '@/shared/hooks';

import { AppText } from '../app-text';
import { useBottomSheetTokens } from './use-bottom-sheet-tokens';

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
  const tokens = useBottomSheetTokens();

  return (
    <View style={styles.container}>
      <View
        style={{
          width: tokens.handle.width,
          height: tokens.handle.height,
          borderRadius: tokens.handle.borderRadius,
          backgroundColor: tokens.handle.backgroundColor,
          marginTop: tokens.handle.marginTop, // Use top margin from token
        }}
      />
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
    const tokens = useBottomSheetTokens();

    return (
      <View style={styles.containerWithTitle}>
        <View
          style={{
            width: tokens.handle.width,
            height: tokens.handle.height,
            borderRadius: tokens.handle.borderRadius,
            backgroundColor: tokens.handle.backgroundColor,
            marginTop: tokens.handle.marginTop,
          }}
        />
        <AppText typography="h4" style={[styles.title, { color: colors.text.primary }]}>
          {title}
        </AppText>
      </View>
    );
  };
}

const styles = StyleSheet.create({
  container: {
    // padding is removed to rely on token margin for exact positioning if needed,
    // but originally had vertical padding.
    // TDS spec says marginTop 12px for handle.
    paddingBottom: 8,
    alignItems: 'center',
  },
  containerWithTitle: {
    paddingBottom: 16,
    alignItems: 'center',
  },
  title: {
    marginTop: 16,
    textAlign: 'center',
  },
});
