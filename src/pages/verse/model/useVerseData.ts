import { useEffect } from 'react';

import { categoryQueries } from '@/entities/category';
import { useLikedVersesStore, useVersesViewStore } from '@/entities/verse';
import { useVerseGestures } from '@/features/verse-swipe';

import { useVerseCategoryState } from './useVerseCategoryState';
import { useVerseList } from './useVerseList';

export function useVerseData() {
  // 1. Category State Management
  const categoryState = useVerseCategoryState();

  // 2. Data Fetching & List Management
  const verseList = useVerseList(categoryState.categorySelection);

  // 3. View State (View Index persistence)
  const { lastViewedIndex, setLastViewedIndex } = useVersesViewStore();

  // 4. Categories Data (for Bottom Sheet)
  const { data: categories } = categoryQueries.useCategories();

  // 5. Liked Verses Actions
  const clearLikedVerses = useLikedVersesStore((state) => state.clearLikedVerses);

  // 6. Gestures & Animation
  // Use custom gesture hook with initial index from store
  const { gesture, animatedStyle, displayedIndex, resetIndex } = useVerseGestures(
    verseList.verses,
    lastViewedIndex,
  );

  // Reset index when category changes
  useEffect(() => {
    resetIndex(0);
  }, [categoryState.categorySelection, resetIndex]);

  // 7. Effects
  // Fetch more verses when approaching the end
  useEffect(() => {
    if (verseList.verses.length > 0) {
      verseList.fetchMoreIfNeeded(displayedIndex);
    }
  }, [displayedIndex, verseList, verseList.verses.length]);

  // Persist displayed index to store
  useEffect(() => {
    setLastViewedIndex(displayedIndex);
  }, [displayedIndex, setLastViewedIndex]);

  // 8. Derived State
  // Current verse (Safe index access)
  const safeIndex = Math.min(displayedIndex, verseList.verses.length - 1);
  const currentVerse = verseList.verses[safeIndex] ?? verseList.verses[0];

  // Format reference: "이사야 41:10"
  const formattedReference = currentVerse
    ? `${currentVerse.book_name} ${currentVerse.chapter}:${currentVerse.verse}`
    : '';

  return {
    // Data
    categories,
    verses: verseList.verses,
    likedVerses: verseList.likedVerses,
    currentVerse,
    formattedReference,
    categorySelection: categoryState.categorySelection,

    // Loading states
    isInitialLoading: verseList.isInitialLoading,
    isApiFetching: verseList.isApiFetching,

    // Gesture
    gesture,
    animatedStyle,

    // Selection state helpers
    isAllSelected: categoryState.isAllSelected,
    isLikedSelected: categoryState.isLikedSelected,
    isCategorySelected: categoryState.isCategorySelected,

    // Handlers
    handleAllCategorySelect: categoryState.handleAllCategorySelect,
    handleLikedCategorySelect: categoryState.handleLikedCategorySelect,
    handleCategorySelect: categoryState.handleCategorySelect,
    clearLikedVerses,
  };
}
