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
        size={60}
        color={colors.text.muted}
      />
      <View style={styles.textContainer}>
        <AppText typography="bodyBold" style={{ color: colors.text.muted }}>
          {isCategoryLiked ? '아직 저장한 말씀이 없어요' : '말씀을 찾을 수 없어요'}
        </AppText>
        <AppText typography="bodyBold" style={[styles.centeredText, { color: colors.text.muted }]}>
          {isCategoryLiked ? '하트를 눌러 말씀을 저장해 보세요' : '다른 주제를 선택해보세요'}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  textContainer: {
    alignItems: 'center',
  },
  centeredText: {
    textAlign: 'center',
  },
});
