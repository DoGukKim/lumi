import { useCallback, useEffect, useMemo, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { Category, useCategories } from '@/entities/category';
import {
  CategoryVerse,
  useCategoryVerseContents,
  useLikedVerses,
  useLikedVersesStore,
  useVerseSettingsStore,
} from '@/entities/verse';
import { useVerseGestures } from '@/features/verse-swipe';

/** 카테고리 선택 타입 */
export type CategorySelection =
  | { type: 'all' }
  | { type: 'liked' }
  | { type: 'category'; id: number };

// Fallback verse if data not loaded
const FALLBACK_VERSE: CategoryVerse = {
  id: 0,
  content: '두려워 말라 내가 너와 함께 함이니라',
  book_name: '이사야',
  chapter: 41,
  verse: 10,
  category_ids: [1],
  book_id: 23,
};

/**
 * VerseScreen에서 사용하는 모든 데이터와 핸들러를 관리하는 커스텀 훅
 */
export function useVerseData() {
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

  // Bottom sheet open state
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
  const isCategorySelected = useCallback(
    (id: number) => categorySelection.type === 'category' && categorySelection.id === id,
    [categorySelection],
  );

  return {
    // Data
    categories,
    verses,
    likedVerses,
    currentVerse,
    formattedReference,
    categorySelection,

    // Loading states
    isInitialLoading,
    isApiFetching,

    // Bottom sheet state
    isBottomSheetOpen,
    setIsBottomSheetOpen,

    // Gesture
    gesture,
    animatedStyle,

    // Selection state helpers
    isAllSelected,
    isLikedSelected,
    isCategorySelected,

    // Handlers
    handleAllCategorySelect,
    handleLikedCategorySelect,
    handleCategorySelect,
    clearLikedVerses,
  };
}
