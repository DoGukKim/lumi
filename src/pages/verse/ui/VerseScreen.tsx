import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useDerivedValue,
  withTiming,
} from 'react-native-reanimated';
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
import { AppText, useColorScheme, useHaptic } from '@/shared';
import { primitives, semantics } from '@/shared/config';
import { Loading } from '@/shared/ui';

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
    isInitialLoading,
    isApiFetching,
    // Actions
    fetchMore,
    saveLastViewedIndex,
  } = useVerseData();
  const { gesture, animatedStyle, displayedIndex, resetIndex } = useVerseGestures(
    verses,
    lastViewedIndex,
  );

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

  const formattedReference = currentVerse
    ? `${currentVerse.book_name} ${currentVerse.chapter}:${currentVerse.verse}`
    : '';

  const { isLiked, showLikeAnimation, toggleLike, handleAnimationFinish } =
    useVerseLikeInteraction(safeCurrentVerse);

  const { isTruncated, numberOfLines, onTextLayout, resetTruncation } = useVerseTruncation();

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

  const theme = useColorScheme();
  const isDark = theme === 'dark';
  const progress = useDerivedValue(() => {
    return withTiming(isDark ? 1 : 0, { duration: 300 });
  }, [isDark]);
  const animatedBackgroundStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      progress.value,
      [0, 1],
      [semantics.color.light.bg.base, semantics.color.dark.bg.base],
    );
    return { backgroundColor };
  });

  const haptic = useHaptic();

  const closeButtonBg = isDark ? primitives.color.gray[700] : primitives.color.base.white;
  const closeIconColor = isDark ? primitives.color.base.white : primitives.color.slate[700];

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
    <Animated.View
      style={[
        styles.container,
        animatedBackgroundStyle,
        { paddingTop: insets.top, paddingBottom: insets.bottom },
      ]}
    >
      {isInitialLoading ? (
        <VerseLoadingView />
      ) : verses.length > 0 && currentVerse ? (
        <GestureDetector gesture={gesture}>
          <View style={styles.contentContainer}>
            <View
              style={[styles.flex1, styles.centered, isApiFetching ? { opacity: 0.3 } : undefined]}
            >
              <VerseCard
                verse={currentVerse}
                formattedReference={formattedReference}
                animatedStyle={animatedStyle}
                isLiked={isLiked}
                onToggleLike={toggleLike}
                maxLines={numberOfLines}
                onTextLayout={onTextLayout}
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

      {!isInitialLoading && (
        <>
          <ThemeToggle />
          <VerseHeartOverlay isVisible={showLikeAnimation} onFinish={handleAnimationFinish} />

          {isTruncated && (
            <Pressable style={styles.showMoreIndicator} onPress={handleShowFullVerse} hitSlop={12}>
              <AppText typography="label" style={styles.showMoreText}>
                더보기
              </AppText>
            </Pressable>
          )}

          <View
            style={[
              styles.categoryButton,
              { bottom: Platform.OS === 'android' ? Math.max(insets.bottom, 20) : insets.bottom },
            ]}
          >
            <View>
              <Pressable
                onPress={() => {
                  haptic('light');
                  router.push('/category-selection');
                }}
                hitSlop={10}
              >
                <View style={[styles.categoryButtonCircle, { backgroundColor: closeButtonBg }]}>
                  <Ionicons name="grid" size={24} color={closeIconColor} />
                </View>
              </Pressable>
            </View>
          </View>

          <View
            style={[
              styles.profileButton,
              {
                bottom:
                  Platform.OS === 'android' ? Math.max(insets.bottom, 20) : insets.bottom + 70,
              },
            ]}
          >
            <View>
              <Pressable
                onPress={() => {
                  haptic('light');
                  router.push('/profile');
                }}
                hitSlop={10}
              >
                <View style={[styles.categoryButtonCircle, { backgroundColor: closeButtonBg }]}>
                  <FontAwesome5 name="user-alt" size={22} color={closeIconColor} />
                </View>
              </Pressable>
            </View>
          </View>

          <View
            style={[
              styles.flameButton,
              { bottom: Platform.OS === 'android' ? Math.max(insets.bottom, 20) : insets.bottom },
            ]}
          >
            <View>
              <Pressable
                onPress={() => {
                  haptic('light');
                  router.push('/profile');
                }}
                hitSlop={10}
              >
                <View style={[styles.flameButtonCircle, { backgroundColor: closeButtonBg }]}>
                  <Ionicons name="flame" size={27} color={closeIconColor} />
                </View>
              </Pressable>
            </View>
          </View>
        </>
      )}

      {/* {__DEV__ && (
            <Pressable
              style={{
                position: 'absolute',
                top: 50,
                left: 20,
                backgroundColor: 'rgba(0,0,0,0.5)',
                padding: 8,
                borderRadius: 8,
                zIndex: 100,
              }}
              onPress={() => router.push('/storage-explorer')}
            >
              <AppText style={{ color: 'white', fontSize: 10 }}>DEV: Storage</AppText>
            </Pressable>
          )} */}
    </Animated.View>
  );
}

export const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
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
  showMoreIndicator: {
    position: 'absolute',
    bottom: '3%',
    alignSelf: 'center',
    zIndex: 20,
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  showMoreText: {
    opacity: 0.5,
    textDecorationLine: 'underline',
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
  categoryButtonCircle: {
    width: 56,
    height: 56,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 1px 1px rgba(0, 0, 0, 0.1)',
  },
  profileButtonCircle: {
    width: 56,
    height: 56,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 1px 1px rgba(0, 0, 0, 0.1)',
  },
  flameButtonCircle: {
    width: 56,
    height: 56,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 1px 1px rgba(0, 0, 0, 0.1)',
  },
});
