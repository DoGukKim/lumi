import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { categoryQueries } from '@/entities/category';
import {
  EmptyVerseList,
  useVerseLikeInteraction,
  useVerseTruncation,
  VerseHeartOverlay,
} from '@/entities/verse';
import { useVerseGestures } from '@/features/verse-swipe';
import { IS_ANDROID, preloadLogoImages, useThemeAnimatedBackground } from '@/shared';

import { useVerseData } from '../model';
import { VerseContent } from './VerseContent';
import { VerseFloatingButtons } from './VerseFloatingButtons';
import { VerseLoadingView } from './VerseLoadingView';

const LARGE_FONT_THRESHOLD = 1.2;
const MAX_LINES_LARGE_FONT = 5;
const MAX_LINES_DEFAULT = 7;

export function VerseScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const {
    verses,
    currentVerse,
    categorySelection,
    lastViewedIndex,
    isLoading,
    isApiFetching,
    fetchMore,
    saveLastViewedIndex,
  } = useVerseData();

  const safeCurrentVerse = useMemo(() => {
    return (
      currentVerse ??
      verses[0] ?? {
        id: 0,
        content: '',
        book_name: '',
        chapter: 0,
        verse: 0,
        category_ids: [],
        book_id: 0,
      }
    );
  }, [currentVerse, verses]);

  const { gesture, animatedStyle, displayedIndex, resetIndex } = useVerseGestures(
    verses,
    lastViewedIndex,
  );

  const { isLiked, showLikeAnimation, toggleLike, handleAnimationFinish } =
    useVerseLikeInteraction(safeCurrentVerse);

  const { fontScale } = useWindowDimensions();
  const { isTruncated, onTextLayout, numberOfLines, resetTruncation } = useVerseTruncation(
    fontScale >= LARGE_FONT_THRESHOLD ? MAX_LINES_LARGE_FONT : MAX_LINES_DEFAULT,
  );

  const { animatedBackgroundStyle } = useThemeAnimatedBackground();

  const formattedReference = currentVerse
    ? `${currentVerse.book_name} ${currentVerse.chapter}:${currentVerse.verse}`
    : '';

  const adjustedBottom = IS_ANDROID ? Math.max(insets.bottom, 20) : insets.bottom;

  const handleShowFullVerse = useCallback(() => {
    if (!currentVerse) return;
    router.push({
      pathname: '/verse-detail',
      params: {
        content: currentVerse.content,
        reference: formattedReference,
      },
    });
  }, [currentVerse, formattedReference, router]);

  useEffect(() => {
    preloadLogoImages().catch(() => {});
  }, []);

  useEffect(() => {
    categoryQueries.prefetchCategories(queryClient);
  }, [queryClient]);

  useEffect(() => {
    resetIndex(0);
  }, [categorySelection, resetIndex]);

  useEffect(() => {
    if (verses.length > 0) {
      fetchMore(displayedIndex);
      saveLastViewedIndex(displayedIndex);
    }
    resetTruncation();
  }, [displayedIndex, verses.length, fetchMore, saveLastViewedIndex, resetTruncation]);

  return (
    <Animated.View style={[styles.container, animatedBackgroundStyle]}>
      {isLoading ? (
        <VerseLoadingView />
      ) : verses.length > 0 && currentVerse ? (
        <VerseContent
          gesture={gesture}
          verse={currentVerse}
          formattedReference={formattedReference}
          animatedStyle={animatedStyle}
          isLiked={isLiked}
          onToggleLike={toggleLike}
          maxLines={numberOfLines}
          onTextLayout={onTextLayout}
          isTruncated={isTruncated}
          onShowMore={handleShowFullVerse}
          isApiFetching={isApiFetching}
        />
      ) : (
        <EmptyVerseList categorySelection={categorySelection} />
      )}

      <VerseHeartOverlay isVisible={showLikeAnimation} onFinish={handleAnimationFinish} />
      {!isLoading && (
        <VerseFloatingButtons
          adjustedBottom={adjustedBottom}
          verseContext={
            currentVerse
              ? {
                  bookName: currentVerse.book_name,
                  chapter: currentVerse.chapter,
                  verse: currentVerse.verse,
                  content: currentVerse.content,
                }
              : null
          }
        />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
