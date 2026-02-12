import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';

import { AppText, Button, useSemanticColor } from '@/shared';
import { useScreenPadding } from '@/shared/hooks';
import { AndroidBackButton } from '@/shared/ui';

export function VerseDetailScreen() {
  const { content, reference } = useLocalSearchParams<{
    content: string;
    reference: string;
  }>();
  const router = useRouter();

  const colors = useSemanticColor();
  const { paddingTop, insets } = useScreenPadding({ headerOffset: 0, topFallback: 80 });

  if (!content || !reference) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: colors.bg.base }]}>
        <AppText typography="h4" style={[{ color: colors.text.primary }]}>
          말씀 데이터를 찾을 수 없습니다.
        </AppText>
        <Button
          size="medium"
          onPress={() => router.back()}
          variant="dark"
          style={{ alignSelf: 'center' }}
        >
          <AppText typography="label" style={[{ color: colors.text.inverse }]}>
            돌아가기
          </AppText>
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <AndroidBackButton variant="close" />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop, paddingBottom: insets.bottom + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <AppText
          typography="h2"
          style={[styles.verseText, { letterSpacing: Platform.OS === 'ios' ? 0.5 : 0 }]}
          lineBreakStrategyIOS="hangul-word"
          allowFontScaling={false}
        >
          {content}
        </AppText>
        <AppText typography="h3" style={styles.referenceText} allowFontScaling={false}>
          {reference}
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
    paddingHorizontal: 20,
  },
  verseText: {
    textAlign: 'left',
    fontWeight: '600',
  },
  referenceText: {
    marginTop: 8,
    opacity: 0.7,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
});
