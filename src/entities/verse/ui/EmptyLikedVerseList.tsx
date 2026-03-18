import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, useSemanticColor } from '@/shared';

export function EmptyLikedVerseList() {
  const colors = useSemanticColor();

  return (
    <View style={styles.container}>
      <Ionicons name="heart-outline" size={60} color={colors.text.muted} />
      <View style={styles.textContainer}>
        <AppText typography="titleSmall" style={{ color: colors.text.muted }}>
          아직 저장한 말씀이 없어요
        </AppText>
        <AppText typography="titleSmall" style={[styles.centeredText, { color: colors.text.muted }]}>
          하트를 눌러 말씀을 저장해 보세요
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
