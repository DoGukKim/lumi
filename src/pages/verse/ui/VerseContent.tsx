import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  EmptyLikedVerseList,
  EmptyVerseList,
  formatVerseReference,
  VerseReference,
  VerseText,
} from '@/entities/verse';
import { VerseHeartOverlay } from '@/features/like-verse';
import { useVerseGestures } from '@/features/swipe-verse';
import { DISABLED_OPACITY, semantics } from '@/shared/config';
import { Loading } from '@/shared/ui/loading';

import type { UseVerseDataReturn } from '../model/useVerseData';
import { VerseActionButtons } from './VerseActionButtons';

export function VerseContent({
  verses,
  currentVerse,
  verseCategoryFilter,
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
  }, [verseCategoryFilter, resetIndex]);

  useEffect(() => {
    if (verses.length > 0) {
      fetchMore(displayedIndex);
    }
  }, [displayedIndex, verses.length, fetchMore]);

  if (verses.length === 0) {
    if (verseCategoryFilter === 'liked') {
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
          <View
            style={[
              styles.centered,
              isApiFetching && { opacity: DISABLED_OPACITY },
              { paddingTop: insets.top, paddingBottom: insets.bottom },
            ]}
          >
            <Animated.View key={currentVerse.id} style={[styles.card, swipeAnimatedStyle]}>
              <View style={styles.verseContainer}>
                <VerseText verse={currentVerse} onShowMore={handleShowMore} />
                <VerseReference verse={currentVerse} />
              </View>

              <VerseActionButtons verse={currentVerse} onLike={handleLikeAnimation} />
            </Animated.View>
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
  card: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verseContainer: {
    alignItems: 'center',
    paddingHorizontal: semantics.layout.screenPaddingHorizontal,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: semantics.zIndex.floating,
  },
});
