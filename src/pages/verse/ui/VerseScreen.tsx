import { useQueryClient } from '@tanstack/react-query';
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { categoryQueries } from '@/entities/category';
import { EmptyVerseList, VerseHeartOverlay } from '@/entities/verse';
import { useVerseGestures } from '@/features/verse-swipe';
import { Loading, preloadLogoImages, semantics, useThemeAnimatedBackground } from '@/shared';

import { useVerseData } from '../model';
import { VerseContent } from './VerseContent';
import { VerseFloatingButtons } from './VerseFloatingButtons';

export function VerseScreen() {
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

  const { gesture, animatedStyle, displayedIndex, resetIndex } = useVerseGestures(
    verses,
    lastViewedIndex,
  );

  const { animatedBackgroundStyle } = useThemeAnimatedBackground();

  const [showLikeAnimation, setShowLikeAnimation] = useState(false);

  const handleLikeAnimation = useCallback(() => {
    setShowLikeAnimation(true);
  }, []);

  const handleLikeAnimationFinish = useCallback(() => {
    setShowLikeAnimation(false);
  }, []);

  const formattedReference = currentVerse
    ? `${currentVerse.book_name} ${currentVerse.chapter}:${currentVerse.verse}`
    : '';

  const adjustedBottom = Math.max(insets.bottom, semantics.safeArea.content.bottomMin);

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
  }, [displayedIndex, verses.length, fetchMore, saveLastViewedIndex]);

  return (
    <Animated.View style={[styles.container, animatedBackgroundStyle]}>
      {isLoading ? (
        <Loading fullScreen accessibilityLabel="말씀을 불러오는 중..." size="large" />
      ) : verses.length > 0 && currentVerse ? (
        <VerseContent
          gesture={gesture}
          verse={currentVerse}
          formattedReference={formattedReference}
          animatedStyle={animatedStyle}
          isApiFetching={isApiFetching}
          onLikeAnimation={handleLikeAnimation}
        />
      ) : (
        <EmptyVerseList categorySelection={categorySelection} />
      )}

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

      <VerseHeartOverlay isVisible={showLikeAnimation} onFinish={handleLikeAnimationFinish} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
