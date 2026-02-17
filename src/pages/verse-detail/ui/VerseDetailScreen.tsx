import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';

import { VerseNotFoundView } from '@/entities/verse';
import { AndroidBackButton, AppText, useScreenPadding } from '@/shared';

export function VerseDetailScreen() {
  const { content, reference } = useLocalSearchParams<{
    content: string;
    reference: string;
  }>();
  const router = useRouter();

  const { paddingTop, insets } = useScreenPadding({ headerOffset: 0, topFallback: 80 });

  if (!content || !reference) {
    return <VerseNotFoundView onBack={() => router.back()} />;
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
});
