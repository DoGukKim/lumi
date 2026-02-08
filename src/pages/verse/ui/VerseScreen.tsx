import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useDerivedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  EmptyVerseList,
  useVerseLikeInteraction,
  VerseCard,
  VerseHeartOverlay,
} from '@/entities/verse';
import { ThemeToggle } from '@/features/theme';
import { useVerseGestures } from '@/features/verse-swipe';
import { primitives, semantics } from '@/shared/config';
import { useColorScheme } from '@/shared/hooks';
import { Loading } from '@/shared/ui';

import { useVerseData } from '../model';
import { VerseLoadingView } from './VerseLoadingView';

export function VerseScreen() {
  const router = useRouter();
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

  const closeButtonBg = isDark ? primitives.color.gray[700] : primitives.color.base.white;
  const closeIconColor = isDark ? primitives.color.base.white : primitives.color.slate[700];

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

          <View
            style={{
              position: 'absolute',
              bottom: Platform.OS === 'android' ? Math.max(insets.bottom, 20) : insets.bottom,
              left: 20,
              zIndex: 10,
            }}
          >
            <View>
              <Pressable onPress={() => router.push('/category-selection')} hitSlop={10}>
                <View
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 9999,
                    backgroundColor: closeButtonBg,
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 1px 1px rgba(0, 0, 0, 0.1)',
                  }}
                >
                  <Ionicons name="grid" size={24} color={closeIconColor} />
                </View>
              </Pressable>
            </View>
          </View>
        </>
      )}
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
  loadingText: {
    fontSize: 16,
    opacity: 0.7,
  },
  fabButton: {
    position: 'absolute',
    bottom: '5%',
    left: '5%',
  },
  profileButton: {
    position: 'absolute',
    right: 20,
    zIndex: 10,
    padding: 8,
  },
  testButton: {
    position: 'absolute',
    left: 20,
    zIndex: 10,
    padding: 8,
  },
  trashButton: {
    position: 'absolute',
    left: 20,
    zIndex: 10,
    padding: 8,
  },

  bottomSheetScrollView: {
    flex: 1,
  },
  bottomSheetContentContainer: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  // 상단 기본 카테고리 섹션
  defaultCategorySection: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  defaultCategoryCard: {
    flex: 1,
    minHeight: 100,
    padding: 14,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  defaultCategoryCardSelected: {
    borderWidth: 2,
  },
  selectedBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  defaultCategoryIcon: {
    position: 'absolute',
    bottom: 12,
    right: 14,
  },
  iconEmoji: {
    fontSize: 28,
  },
  // 구분선
  sectionDivider: {
    height: 1,
    marginBottom: 16,
  },
  // 기존 카테고리 그리드
  categoryGrid: {
    gap: 12,
  },
  categoryCardWrapper: {
    width: '48%',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
});
