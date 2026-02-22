import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { VerseNotFoundView } from '@/entities/verse';
import { useShareActions, useShareImageCapture } from '@/features/verse-share';
import {
  AndroidBackButton,
  IS_ANDROID,
  semantics,
  useScreenLayout,
  useSemanticColor,
} from '@/shared';

import { ShareableCard } from './ShareableCard';
import { ShareActions } from './ShareActions';

type ShareVerseSearchParams = {
  content: string;
  reference: string;
};

export function ShareVerseScreen() {
  const { content, reference } = useLocalSearchParams<ShareVerseSearchParams>();
  const router = useRouter();
  const colors = useSemanticColor();
  const { paddingTop, paddingBottom } = useScreenLayout({
    headerOffset: IS_ANDROID ? semantics.safeArea.header.expanded : 0,
  });

  const { viewRef, captureImage } = useShareImageCapture();
  const { saveToGallery, copyToClipboard, openNativeShare } = useShareActions({
    verseContent: content ?? '',
    verseReference: reference ?? '',
    captureImage,
  });

  if (!content || !reference) {
    return <VerseNotFoundView onBack={() => router.back()} />;
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg.base }]}>
      <AndroidBackButton variant="close" />

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingTop, paddingBottom }]}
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
});
