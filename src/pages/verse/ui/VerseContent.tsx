import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';

import {
  EmptyLikedVerseList,
  EmptyVerseList,
  VerseCard,
  VerseHeartOverlay,
} from '@/entities/verse';
import { useVerseGestures } from '@/features/verse-swipe';
import { Loading, semantics } from '@/shared';

import { useVerseData } from '../model';

export function VerseContent() {
  const {
    verses,
    currentVerse,
    categorySelection,
    lastViewedIndex,
    isApiFetching,
    fetchMore,
    saveLastViewedIndex,
  } = useVerseData();

  const { gesture, swipeAnimatedStyle, displayedIndex, resetIndex } = useVerseGestures(
    verses,
    lastViewedIndex,
  );

  const [showLikeAnimation, setShowLikeAnimation] = useState(false);

  const handleLikeAnimation = useCallback(() => {
    setShowLikeAnimation(true);
  }, []);

  const handleLikeAnimationFinish = useCallback(() => {
    setShowLikeAnimation(false);
  }, []);

  useEffect(() => {
    resetIndex(0);
  }, [categorySelection, resetIndex]);

  useEffect(() => {
    if (verses.length > 0) {
      fetchMore(displayedIndex);
      saveLastViewedIndex(displayedIndex);
    }
  }, [displayedIndex, verses.length, fetchMore, saveLastViewedIndex]);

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
          <View style={[styles.centered, isApiFetching && { opacity: 0.3 }]}>
            <VerseCard
              verse={currentVerse}
              swipeAnimatedStyle={swipeAnimatedStyle}
              onLikeAnimation={handleLikeAnimation}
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
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: semantics.zIndex.floating,
  },
});
