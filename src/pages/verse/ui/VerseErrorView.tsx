import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { semantics, useSemanticColor } from '@/shared/config';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';

interface VerseErrorViewProps {
  onRetry: () => void;
}

export function VerseErrorView({ onRetry }: VerseErrorViewProps) {
  const colors = useSemanticColor();

  return (
    <View style={styles.container}>
      <Ionicons name="cloud-offline-outline" size={60} color={colors.text.secondary} />
      <View style={styles.textContainer}>
        <AppText typography="subtitle2" colorToken="secondary">
          말씀을 불러오지 못했어요
        </AppText>
        <AppText typography="caption2" colorToken="secondary" style={styles.centeredText}>
          네트워크 연결을 확인하고 다시 시도해주세요
        </AppText>
      </View>
      <Button
        variant="secondary"
        size="xlarge"
        shape="pill"
        display="block"
        labelTypography="subtitle2"
        onPress={onRetry}
      >
        다시 시도
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: semantics.spacing.sm,
    paddingHorizontal: semantics.spacing.lg,
  },
  textContainer: {
    alignItems: 'center',
    gap: semantics.spacing['2xs'],
  },
  centeredText: {
    textAlign: 'center',
  },
});
