import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, useSemanticColor } from '@/shared';

interface EmptyVerseListProps {
  message?: string;
  subMessage?: string;
}

export function EmptyVerseList({
  message = '말씀을 찾을 수 없습니다',
  subMessage = '다른 카테고리를 선택해보세요',
}: EmptyVerseListProps) {
  const colors = useSemanticColor();

  return (
    <View style={styles.container}>
      <Ionicons name="documents-outline" size={64} color={colors.text.muted} />
      <View style={styles.textContainer}>
        <AppText typography="h3" style={{ color: colors.text.secondary }}>
          {message}
        </AppText>
        <AppText typography="body2" style={{ color: colors.text.muted, textAlign: 'center' }}>
          {subMessage}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    height: 300, // Min height to look good in list
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
  },
  textContainer: {
    alignItems: 'center',
    gap: 8,
  },
});
