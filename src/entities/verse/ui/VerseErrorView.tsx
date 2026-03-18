import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, useSemanticColor } from '@/shared';

interface VerseErrorViewProps {
  onRetry: () => void;
}

export function VerseErrorView({ onRetry }: VerseErrorViewProps) {
  const colors = useSemanticColor();

  return (
    <View style={styles.container}>
      <Ionicons name="cloud-offline-outline" size={60} color={colors.text.muted} />
      <View style={styles.textContainer}>
        <AppText typography="titleSmall" style={{ color: colors.text.muted }}>
          말씀을 불러오지 못했어요
        </AppText>
        <AppText typography="titleSmall" style={[styles.centeredText, { color: colors.text.muted }]}>
          네트워크 연결을 확인하고 다시 시도해주세요
        </AppText>
      </View>
      <Button variant="dark" size="xlarge" shape="pill" display="block" onPress={onRetry}>
        <AppText typography="titleSmall" style={{ color: colors.text.inverse }}>
          다시 시도
        </AppText>
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
  },
  textContainer: {
    alignItems: 'center',
    gap: 4,
  },
  centeredText: {
    textAlign: 'center',
  },
});
