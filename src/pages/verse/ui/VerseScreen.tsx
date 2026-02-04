import { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';

import { Category, CategoryCard, useCategories } from '@/entities/category';
import {
  CategoryVerse,
  EmptyVerseList,
  useCategoryVerseContents,
  useLikedVerses,
  useLikedVersesStore,
  useVerseSettingsStore,
  VerseCard,
} from '@/entities/verse';
import { useVerseGestures } from '@/features/verse-swipe';
import { useSemanticColor } from '@/shared/hooks';
import { AppText, Asset, BottomSheet, createBottomSheetHandleWithTitle } from '@/shared/ui';

/** 카테고리 선택 타입 */
type CategorySelection = { type: 'all' } | { type: 'liked' } | { type: 'category'; id: number };

// 카테고리 타이틀이 포함된 핸들 컴포넌트
const CategoryBottomSheetHandle = createBottomSheetHandleWithTitle('카테고리');

// Fallback verse if data not loaded
const FALLBACK_VERSE: CategoryVerse = {
  id: 0,
  content: '두려워 말라 내가 너와 함께 함이니라',
  book_name: '이사야',
  chapter: 41,
  verse: 10,
  category_ids: [1],
  book_id: 23, // 이사야의 book_id (임시 값, DB와 확인 필요)
};

export function VerseScreen() {
  // Safe Area Insets
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const lastNavTimeRef = useRef(0);

  // Dynamic Theme Colors (Semantic Tokens)
  const colors = useSemanticColor();
  const backgroundColor = colors.bg.base;
  const textColor = colors.text.primary;

  // Category selection state (restore from store)
  const { lastSelectedCategoryId, lastViewedIndex, setLastViewedIndex } = useVerseSettingsStore(
    useShallow((state) => ({
      lastSelectedCategoryId: state.lastSelectedCategoryId,
      lastViewedIndex: state.lastViewedIndex,
      setLastViewedIndex: state.setLastViewedIndex,
    })),
  );

  // 카테고리 선택 상태 (확장된 타입)
  const [categorySelection, setCategorySelection] = useState<CategorySelection>(() => {
    if (lastSelectedCategoryId === null) {
      return { type: 'all' };
    }
    return { type: 'category', id: lastSelectedCategoryId };
  });

  // Bottom sheet test state
  const [isBottomSheetOpen, setIsBottomSheetOpen] = useState(false);

  // Fetch categories
  const { data: categories } = useCategories();

  // 좋아요한 구절 목록
  const likedVerses = useLikedVerses();
  const clearLikedVerses = useLikedVersesStore((state) => state.clearLikedVerses);

  // API에서 가져올 categoryId (all 또는 특정 카테고리일 때만)
  const apiCategoryId = useMemo(() => {
    if (categorySelection.type === 'all') return null;
    if (categorySelection.type === 'category') return categorySelection.id;
    return null; // liked일 경우 API 호출 안 함
  }, [categorySelection]);

  // API로 구절 가져오기 (liked가 아닐 때만 사용)
  const {
    verses: apiVerseContents,
    isLoading: isApiLoading,
    isFetching: isApiFetching,
    fetchMoreIfNeeded,
  } = useCategoryVerseContents(categorySelection.type !== 'liked' ? apiCategoryId : null);

  // 로딩 상태 (처음 데이터가 아예 없을 때만 풀스크린 로딩)
  const isInitialLoading =
    categorySelection.type !== 'liked' && isApiLoading && apiVerseContents.length === 0;

  // Memoized verses list (데이터 소스 분기)
  const verses = useMemo(() => {
    if (categorySelection.type === 'liked') {
      // 마음에 새긴 말씀: 로컬 저장소에서 가져오기
      return likedVerses;
    }
    // 모든 주제 또는 특정 카테고리: API에서 가져오기
    if (apiVerseContents && apiVerseContents.length > 0) {
      return apiVerseContents;
    }
    return [FALLBACK_VERSE];
  }, [categorySelection.type, likedVerses, apiVerseContents]);

  // Use custom gesture hook with initial index from store
  const { gesture, animatedStyle, displayedIndex } = useVerseGestures(verses, lastViewedIndex);

  // Fetch more verses when approaching the end
  useEffect(() => {
    if (verses.length > 0) {
      fetchMoreIfNeeded(displayedIndex);
    }
  }, [displayedIndex, fetchMoreIfNeeded, verses.length]);

  // Persist displayed index to store
  useEffect(() => {
    setLastViewedIndex(displayedIndex);
  }, [displayedIndex, setLastViewedIndex]);

  // Current verse (안전한 인덱스 접근)
  const safeIndex = Math.min(displayedIndex, verses.length - 1);
  const currentVerse = verses[safeIndex] ?? verses[0];

  // Format reference: "이사야 41:10"
  const formattedReference = currentVerse
    ? `${currentVerse.book_name} ${currentVerse.chapter}:${currentVerse.verse}`
    : '';

  // 기본 카테고리 선택 핸들러 (모든 주제)
  const handleAllCategorySelect = useCallback(() => {
    setCategorySelection({ type: 'all' });
    setIsBottomSheetOpen(false);
  }, []);

  // 마음에 새긴 말씀 선택 핸들러
  const handleLikedCategorySelect = useCallback(() => {
    setCategorySelection({ type: 'liked' });
    setIsBottomSheetOpen(false);
  }, []);

  // 일반 카테고리 선택 핸들러
  const handleCategorySelect = useCallback((category: Category | null) => {
    if (!category) {
      setCategorySelection({ type: 'all' });
    } else {
      setCategorySelection({ type: 'category', id: category.id });
    }
    setIsBottomSheetOpen(false);
  }, []);

  // 선택 상태 체크 헬퍼
  const isAllSelected = categorySelection.type === 'all';
  const isLikedSelected = categorySelection.type === 'liked';
  const isCategorySelected = (id: number) =>
    categorySelection.type === 'category' && categorySelection.id === id;

  // Loading state (Initial only)
  if (isInitialLoading) {
    return (
      <View style={styles.flex1}>
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar style="auto" />
        <View
          style={[
            styles.container,
            styles.centered,
            { backgroundColor, paddingTop: insets.top, paddingBottom: insets.bottom },
          ]}
        >
          <ActivityIndicator size="large" color={textColor} />
          <AppText style={[styles.loadingText, { color: textColor }]}>
            말씀을 불러오는 중...
          </AppText>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.flex1}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="auto" />

      <View
        style={[
          styles.container,
          { backgroundColor, paddingTop: insets.top, paddingBottom: insets.bottom },
        ]}
      >
        {/* Swipe Area */}
        {verses.length > 0 ? (
          <GestureDetector gesture={gesture}>
            <View style={styles.contentContainer}>
              <View style={[styles.flex1, styles.centered, isApiFetching && { opacity: 0.3 }]}>
                <VerseCard
                  verse={currentVerse}
                  formattedReference={formattedReference}
                  animatedStyle={animatedStyle}
                />
              </View>
              {isApiFetching && (
                <View style={styles.loadingOverlay}>
                  <ActivityIndicator size="large" color={textColor} />
                </View>
              )}
            </View>
          </GestureDetector>
        ) : (
          <EmptyVerseList
            message={
              categorySelection.type === 'liked'
                ? '아직 저장된 말씀이 없어요'
                : '말씀을 찾을 수 없습니다'
            }
            subMessage={
              categorySelection.type === 'liked'
                ? '마음에 드는 구절의 하트 버튼을 눌러보세요'
                : '다른 주제를 선택해보세요'
            }
          />
        )}

        {/* 세이프 영역 아래에 위치하도록 조정 필요. 추후 수정 필요. */}
        <Pressable style={styles.fabButton} onPress={() => setIsBottomSheetOpen(true)}>
          <Asset.Icon
            name="grid-outline"
            frameShape={Asset.frameShape.CircleLarge}
            backgroundColor={colors.primary.main}
            color={colors.text.inverse}
          />
        </Pressable>
      </View>

      {/* Profile Button */}
      <Pressable
        style={[styles.profileButton, { top: insets.top + 10 }]}
        onPress={() => {
          const now = Date.now();
          if (now - lastNavTimeRef.current < 500) return;
          lastNavTimeRef.current = now;
          router.push('/profile');
        }}
        hitSlop={10}
      >
        <Asset.Icon
          name="person-circle-outline"
          frameShape={Asset.frameShape.CircleMedium}
          color={colors.text.primary}
        />
      </Pressable>

      {/* Dev Test Button */}
      {__DEV__ && (
        <Pressable
          style={[styles.testButton, { top: insets.top + 10 }]}
          onPress={() => router.push('/test')}
          hitSlop={10}
        >
          <Asset.Icon
            name="construct-outline"
            frameShape={Asset.frameShape.CircleSmall}
            color={colors.text.muted}
          />
        </Pressable>
      )}

      {/* Temp Batch Delete Button (Dev Only or Temporary) */}
      <Pressable
        style={[styles.trashButton, { top: insets.top + 60 }]}
        onPress={clearLikedVerses}
        hitSlop={10}
      >
        <Asset.Icon
          name="trash-outline"
          frameShape={Asset.frameShape.CircleSmall}
          color={colors.feedback.error}
        />
      </Pressable>

      <BottomSheet
        isOpen={isBottomSheetOpen}
        onClose={() => setIsBottomSheetOpen(false)}
        snapPoints={['80%']}
        initialSnapIndex={0}
        contentPaddingHorizontal={0}
        handleComponent={CategoryBottomSheetHandle}
      >
        <BottomSheetFlatList<Category>
          data={categories}
          keyExtractor={(item: Category) => item.id.toString()}
          numColumns={2}
          columnWrapperStyle={styles.categoryGrid}
          contentContainerStyle={styles.bottomSheetContentContainer}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <>
              {/* 상단 기본 카테고리 섹션 */}
              <View style={styles.defaultCategorySection}>
                {/* 모든 주제 */}
                <Pressable
                  style={[
                    styles.defaultCategoryCard,
                    { backgroundColor: colors.bg.surface },
                    isAllSelected && [
                      styles.defaultCategoryCardSelected,
                      { borderColor: colors.primary.main },
                    ],
                  ]}
                  onPress={handleAllCategorySelect}
                  accessibilityRole="button"
                  accessibilityLabel="모든 주제 카테고리"
                  accessibilityState={{ selected: isAllSelected }}
                >
                  <AppText
                    typography="label"
                    style={{ color: colors.text.primary, fontWeight: '600' }}
                  >
                    모든 주제
                  </AppText>
                  {isAllSelected && (
                    <Asset.Icon
                      name="checkmark"
                      frameShape={Asset.frameShape.CircleXSmall}
                      backgroundColor={colors.primary.main}
                      color={colors.text.inverse}
                      style={styles.selectedBadge}
                    />
                  )}
                  <View style={styles.defaultCategoryIcon}>
                    <AppText style={styles.iconEmoji}>✨</AppText>
                  </View>
                </Pressable>

                {/* 마음에 새긴 말씀 */}
                <Pressable
                  style={[
                    styles.defaultCategoryCard,
                    { backgroundColor: colors.bg.surface },
                    isLikedSelected && [
                      styles.defaultCategoryCardSelected,
                      { borderColor: colors.primary.main },
                    ],
                  ]}
                  onPress={handleLikedCategorySelect}
                  accessibilityRole="button"
                  accessibilityLabel="마음에 새긴 말씀 카테고리"
                  accessibilityState={{ selected: isLikedSelected }}
                >
                  <AppText
                    typography="label"
                    style={{ color: colors.text.primary, fontWeight: '600' }}
                  >
                    마음에 새긴 말씀
                  </AppText>
                  <AppText typography="caption" style={{ color: colors.text.muted, marginTop: 2 }}>
                    {likedVerses.length}개 저장됨
                  </AppText>
                  {isLikedSelected && (
                    <Asset.Icon
                      name="checkmark"
                      frameShape={Asset.frameShape.CircleXSmall}
                      backgroundColor={colors.primary.main}
                      color={colors.text.inverse}
                      style={styles.selectedBadge}
                    />
                  )}
                  <View style={styles.defaultCategoryIcon}>
                    <AppText style={styles.iconEmoji}>❤️</AppText>
                  </View>
                </Pressable>
              </View>

              {/* 구분선 */}
              <View style={[styles.sectionDivider, { backgroundColor: colors.text.muted }]} />
            </>
          }
          renderItem={({ item }: { item: Category }) => (
            <View style={styles.categoryCardWrapper}>
              <CategoryCard
                category={item}
                isSelected={isCategorySelected(item.id)}
                onPress={handleCategorySelect}
              />
            </View>
          )}
        />
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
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
