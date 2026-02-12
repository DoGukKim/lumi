import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { type CategorySelection } from '@/entities/category';
import { AppText, useSemanticColor } from '@/shared';

interface EmptyVerseListProps {
  categorySelection?: CategorySelection;
}

export function EmptyVerseList({ categorySelection = 'all' }: EmptyVerseListProps) {
  const colors = useSemanticColor();
  const isCategoryLiked = categorySelection === 'liked';

  return (
    <View style={styles.container}>
      <Ionicons
        name={isCategoryLiked ? 'heart-outline' : 'documents-outline'}
        size={64}
        color={colors.text.muted}
      />
      <View style={styles.textContainer}>
        <AppText typography="h3" style={{ color: colors.text.secondary }}>
          {isCategoryLiked ? '아직 저장된 말씀이 없어요' : '말씀을 찾을 수 없습니다'}
        </AppText>
        <AppText typography="body2" style={[styles.centeredText, { color: colors.text.muted }]}>
          {isCategoryLiked
            ? '마음에 드는 구절의 하트 버튼을 눌러보세요'
            : '다른 주제를 선택해보세요'}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 14,
  },
  textContainer: {
    alignItems: 'center',
    gap: 8,
  },
  centeredText: {
    textAlign: 'center',
  },
});
