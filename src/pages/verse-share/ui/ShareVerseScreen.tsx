import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { useShareActions, useShareImageCapture } from '@/features/verse-share';
import { AppText, Button, useSemanticColor } from '@/shared';
import { useScreenPadding } from '@/shared/hooks';
import { AndroidBackButton } from '@/shared/ui';

import { ShareableCard } from './ShareableCard';
import { ShareActions } from './ShareActions';

type ShareVerseSearchParams = {
  content: string;
  reference: string;
};

function ShareVerseErrorView({ onBack }: { onBack: () => void }) {
  const colors = useSemanticColor();

  return (
    <View style={[styles.errorContainer, { backgroundColor: colors.bg.base }]}>
      <AppText typography="h4">말씀 데이터를 찾을 수 없습니다.</AppText>
      <Button size="medium" onPress={onBack} variant="dark" style={{ alignSelf: 'center' }}>
        <AppText typography="label" style={[{ color: colors.text.inverse }]}>
          돌아가기
        </AppText>
      </Button>
    </View>
  );
}

export function ShareVerseScreen() {
  const { content, reference } = useLocalSearchParams<ShareVerseSearchParams>();
  const router = useRouter();
  const colors = useSemanticColor();
  const { paddingTop, insets } = useScreenPadding({ headerOffset: 10, topFallback: 80 });

  const { viewRef, captureImage } = useShareImageCapture();
  const { saveToGallery, copyToClipboard, openNativeShare } = useShareActions({
    verseContent: content ?? '',
    verseReference: reference ?? '',
    captureImage,
  });

  if (!content || !reference) {
    return <ShareVerseErrorView onBack={() => router.back()} />;
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg.base }]}>
      <AndroidBackButton variant="close" />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop, paddingBottom: insets.bottom + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ShareableCard
          viewRef={viewRef}
          verse={{
            content,
            reference,
          }}
        />

        <ShareActions
          onSaveToGallery={saveToGallery}
          onCopyToClipboard={copyToClipboard}
          onOpenShare={openNativeShare}
        />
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
});
