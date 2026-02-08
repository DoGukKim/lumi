import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText, useSemanticColor } from '@/shared';

export function VerseDetailScreen() {
  const params = useLocalSearchParams<{
    content: string;
    reference: string;
  }>();
  const router = useRouter();
  const colors = useSemanticColor();

  if (!params.content || !params.reference) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: colors.bg.base }]}>
        <AppText typography="body1">말씀 데이터를 찾을 수 없습니다.</AppText>
        <Pressable onPress={() => router.back()} style={styles.errorButton}>
          <AppText typography="label" colorToken="inverse" style={styles.errorButtonText}>
            돌아가기
          </AppText>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg.base }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <AppText typography="h2" style={styles.verseText} lineBreakStrategyIOS="hangul-word">
          {params.content}
        </AppText>
        <AppText typography="h3" style={styles.referenceText}>
          - {params.reference} -
        </AppText>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 32,
    paddingVertical: 40,
    alignItems: 'center',
    gap: 20,
  },
  verseText: {
    textAlign: 'center',
    fontWeight: '600',
    letterSpacing: 1,
  },
  referenceText: {
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  errorButton: {
    backgroundColor: '#333',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  errorButtonText: {
    textAlign: 'center',
  },
});
