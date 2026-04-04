import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  EmptyLikedVerseList,
  EmptyVerseList,
  formatVerseReference,
  VerseCard,
} from '@/entities/verse';
import { useCopyVerse } from '@/features/verse-copy';
import { useVerseLikeInteraction, VerseHeartOverlay } from '@/features/verse-like';
import { useVerseGestures } from '@/features/verse-swipe';
import { DISABLED_OPACITY, Loading, semantics } from '@/shared';

import type { UseVerseDataReturn } from '../model';

export function VerseContent({
  verses,
  currentVerse,
  categorySelection,
  isApiFetching,
  fetchMore,
}: UseVerseDataReturn) {
  const insets = useSafeAreaInsets();
  const { gesture, swipeAnimatedStyle, displayedIndex, resetIndex } = useVerseGestures(verses);

  const [showLikeAnimation, setShowLikeAnimation] = useState(false);

  const handleLikeAnimation = useCallback(() => {
    setShowLikeAnimation(true);
  }, []);

  const handleLikeAnimationFinish = useCallback(() => {
    setShowLikeAnimation(false);
  }, []);

  const { isLiked, toggleLike } = useVerseLikeInteraction(currentVerse, {
    onLikeAnimation: handleLikeAnimation,
  });

  const { copyVerse } = useCopyVerse();

  const handleCopy = useCallback(() => {
    if (!currentVerse) return;
    copyVerse(currentVerse.content, formatVerseReference(currentVerse));
  }, [currentVerse, copyVerse]);

  const handleShowMore = useCallback(() => {
    if (!currentVerse) return;
    router.push({
      pathname: '/verse-detail',
      params: {
        content: currentVerse.content,
        reference: formatVerseReference(currentVerse),
      },
    });
  }, [currentVerse]);

  useEffect(() => {
    resetIndex(0);
  }, [categorySelection, resetIndex]);

  useEffect(() => {
    if (verses.length > 0) {
      fetchMore(displayedIndex);
    }
  }, [displayedIndex, verses.length, fetchMore]);

  if (verses.length === 0) {
    if (categorySelection === 'liked') {
      return <EmptyLikedVerseList />;
    }
    return <EmptyVerseList />;
  }

  if (!currentVerse) {
    return null;
  }

  return (
    <>
      <GestureDetector gesture={gesture}>
        <View style={styles.contentContainer}>
          <View style={[styles.centered, isApiFetching && { opacity: DISABLED_OPACITY }]}>
            <VerseCard
              key={currentVerse.id}
              verse={currentVerse}
              swipeAnimatedStyle={swipeAnimatedStyle}
              insets={{ top: insets.top, bottom: insets.bottom }}
              isLiked={isLiked}
              onToggleLike={toggleLike}
              onCopy={handleCopy}
              onShowMore={handleShowMore}
            />
          </View>

          {!!isApiFetching && (
            <View style={styles.loadingOverlay}>
              <Loading size="large" accessibilityLabel="추가 로딩 중" />
            </View>
          )}
        </View>
      </GestureDetector>

      <VerseHeartOverlay isVisible={showLikeAnimation} onFinish={handleLikeAnimationFinish} />
    </>
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: semantics.zIndex.floating,
  },
});
