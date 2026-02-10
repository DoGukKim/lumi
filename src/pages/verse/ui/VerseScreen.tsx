import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { categoryQueries } from '@/entities/category';
import {
  EmptyVerseList,
  useVerseLikeInteraction,
  useVerseTruncation,
  VerseCard,
  VerseHeartOverlay,
} from '@/entities/verse';
import { ThemeToggle } from '@/features/theme';
import { useVerseGestures } from '@/features/verse-swipe';
import { useThemeAnimatedBackground } from '@/shared';
import { FloatingActionButton, Loading } from '@/shared/ui';

import { useVerseData } from '../model';
import { VerseLoadingView } from './VerseLoadingView';

export function VerseScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const {
    // Data
    verses,
    currentVerse,
    categorySelection,
    lastViewedIndex,
    // Loading states
    isLoading,
    isApiFetching,
    // Actions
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
    fontScale >= 1.2 ? 5 : 7,
  );

  const { animatedBackgroundStyle } = useThemeAnimatedBackground();

  const formattedReference = currentVerse
    ? `${currentVerse.book_name} ${currentVerse.chapter}:${currentVerse.verse}`
    : '';

  const adjustedBottom = Platform.OS === 'android' ? Math.max(insets.bottom, 20) : insets.bottom;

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
        <GestureDetector gesture={gesture}>
          <View style={styles.contentContainer}>
            <View style={[styles.centered, isApiFetching ? { opacity: 0.3 } : undefined]}>
              <VerseCard
                verse={currentVerse}
                formattedReference={formattedReference}
                animatedStyle={animatedStyle}
                isLiked={isLiked}
                onToggleLike={toggleLike}
                maxLines={numberOfLines}
                onTextLayout={onTextLayout}
                isTruncated={isTruncated}
                onShowMore={handleShowFullVerse}
              />
            </View>
            {!!isApiFetching && (
              <View style={styles.loadingOverlay}>
                <Loading size="large" accessibilityLabel="추가 로딩 중" />
              </View>
            )}
          </View>
        </GestureDetector>
      ) : (
        <EmptyVerseList
          message={
            categorySelection === 'liked' ? '아직 저장된 말씀이 없어요' : '말씀을 찾을 수 없습니다'
          }
          subMessage={
            categorySelection === 'liked'
              ? '마음에 드는 구절의 하트 버튼을 눌러보세요'
              : '다른 주제를 선택해보세요'
          }
        />
      )}

      {!isLoading && (
        <>
          <ThemeToggle />
          <VerseHeartOverlay isVisible={showLikeAnimation} onFinish={handleAnimationFinish} />

          <FloatingActionButton
            icon={(color) => <Ionicons name="grid" size={24} color={color} />}
            onPress={() => router.push('/category-selection')}
            positionStyle={[styles.categoryButton, { bottom: adjustedBottom }]}
          />
          <FloatingActionButton
            icon={(color) => <FontAwesome5 name="user-alt" size={22} color={color} />}
            onPress={() => router.push('/profile')}
            positionStyle={[styles.profileButton, { bottom: adjustedBottom + 70 }]}
          />
          <FloatingActionButton
            icon={(color) => <Ionicons name="flame" size={27} color={color} />}
            onPress={() => router.push('/profile')}
            positionStyle={[styles.flameButton, { bottom: adjustedBottom }]}
          />
        </>
      )}
    </Animated.View>
  );
}

export const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  categoryButton: {
    position: 'absolute',
    left: 20,
    zIndex: 10,
  },
  profileButton: {
    position: 'absolute',
    right: 20,
    zIndex: 10,
  },
  flameButton: {
    position: 'absolute',
    right: 20,
    zIndex: 10,
  },
});
