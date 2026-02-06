import { useCallback } from 'react';

import { useLikedVersesStore, useVersesViewStore } from '@/entities/verse';

import { useVerseCategoryState } from './useVerseCategoryState';
import { useVerseList } from './useVerseList';

export function useVerseData() {
  // 1. Category State Management
  const categoryState = useVerseCategoryState();

  // 2. Data Fetching & List Management
  const verseList = useVerseList(categoryState.categorySelection);
  const { fetchMoreIfNeeded } = verseList;

  // 3. View State (View Index persistence)
  const { lastViewedIndex, setLastViewedIndex } = useVersesViewStore();

  // 4. Liked Verses Actions
  const clearLikedVerses = useLikedVersesStore((state) => state.clearLikedVerses);

  // 5. Derived Data Helpers
  const currentVerse =
    verseList.verses.length > 0
      ? (verseList.verses[Math.min(lastViewedIndex, verseList.verses.length - 1)] ??
        verseList.verses[0])
      : null;

  // Stable handler for fetching more
  const fetchMore = useCallback(
    (index: number) => {
      fetchMoreIfNeeded(index);
    },
    [fetchMoreIfNeeded],
  );

  return {
    // Data
    verses: verseList.verses,
    likedVerses: verseList.likedVerses,
    currentVerse,
    categorySelection: categoryState.categorySelection,
    lastViewedIndex,

    // Loading states
    isInitialLoading: verseList.isInitialLoading,
    isApiFetching: verseList.isApiFetching,

    // Selection state helpers
    isAllSelected: categoryState.isAllSelected,
    isLikedSelected: categoryState.isLikedSelected,
    isCategorySelected: categoryState.isCategorySelected,

    // Handlers
    handleAllCategorySelect: categoryState.handleAllCategorySelect,
    handleLikedCategorySelect: categoryState.handleLikedCategorySelect,
    handleCategorySelect: categoryState.handleCategorySelect,
    clearLikedVerses,

    // Explicit Data Actions (to be used by View)
    fetchMore,
    saveLastViewedIndex: setLastViewedIndex,
  };
}
