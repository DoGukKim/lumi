import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useShareActions, useShareImageCapture } from '@/features/verse-share';
import { AppText, Asset, useSemanticColor } from '@/shared';

import { ShareableCard } from './ShareableCard';
import { ShareActions } from './ShareActions';

export function ShareVerseScreen() {
  const params = useLocalSearchParams<{
    verseId: string;
    content: string;
    reference: string;
  }>();
  const router = useRouter();
  const colors = useSemanticColor();
  const insets = useSafeAreaInsets();

  const { viewRef, captureImage, isCapturing } = useShareImageCapture();
  const { saveToGallery, copyToClipboard, openNativeShare, isLoading } = useShareActions({
    verseContent: params.content ?? '',
    verseReference: params.reference ?? '',
    captureImage,
  });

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

  const loading = isLoading || isCapturing;

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg.base }]}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable
          onPress={() => router.back()}
          accessibilityLabel="닫기"
          accessibilityRole="button"
        >
          <Asset.Icon
            name="close"
            frameShape={Asset.frameShape.SquareLarge}
            color={colors.text.primary}
            backgroundColor="transparent"
          />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.cardWrapper}>
          <ShareableCard
            viewRef={viewRef}
            verse={{
              content: params.content,
              reference: params.reference,
            }}
          />
        </View>

        <ShareActions
          onSaveToGallery={saveToGallery}
          onCopyToClipboard={copyToClipboard}
          onOpenShare={openNativeShare}
          isLoading={loading}
        />
      </ScrollView>

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={colors.primary.main} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    paddingHorizontal: 8,
  },
  scrollContent: {
    paddingHorizontal: 32,
    paddingBottom: 32,
  },
  cardWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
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
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
