import { useCallback, useEffect, useMemo, useRef } from 'react';

import { CategorySelection, useCategorySettingStore } from '@/entities/category';
import {
  CategoryVerse,
  useCategoryVerses,
  useLikedVerses,
  useVersesViewStore,
} from '@/entities/verse';

export interface UseVerseDataReturn {
  verses: CategoryVerse[];
  categorySelection: CategorySelection;
  lastViewedIndex: number;
  currentVerse: CategoryVerse | null;
  isInitialLoading: boolean;
  isApiFetching: boolean;

  fetchMore: (index: number) => void;
  saveLastViewedIndex: (index: number) => void;
}

export function useVerseData(): UseVerseDataReturn {
  const { categorySelection } = useCategorySettingStore();
  const likedVerses = useLikedVerses();

  const apiCategoryId = useMemo(() => {
    if (categorySelection === 'all') return 'all';
    if (categorySelection === 'liked') return 'liked' as const;
    if (typeof categorySelection === 'number') return categorySelection;
    return 'all';
  }, [categorySelection]);

  const query = useCategoryVerses(apiCategoryId, {
    enabled: categorySelection !== 'liked',
  });

  const allVerses = useMemo(() => {
    return query.data?.pages.flat() ?? [];
  }, [query.data]);

  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;

  const fetchStateRef = useRef({
    totalCount: allVerses.length,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  });

  useEffect(() => {
    fetchStateRef.current = {
      totalCount: allVerses.length,
      hasNextPage,
      isFetchingNextPage,
      fetchNextPage,
    };
  });

  const fetchMore = useCallback((currentIndex: number) => {
    const { totalCount, hasNextPage, isFetchingNextPage, fetchNextPage } = fetchStateRef.current;
    const threshold = totalCount - 5;

    if (currentIndex >= threshold && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, []);

  const isInitialLoading =
    categorySelection !== 'liked' && query.isLoading && allVerses.length === 0;

  const verses = useMemo(() => {
    if (categorySelection === 'liked') {
      return likedVerses;
    }
    return allVerses;
  }, [categorySelection, likedVerses, allVerses]);

  const { lastViewedIndex, setLastViewedIndex } = useVersesViewStore();

  const currentVerse =
    verses.length > 0 ? (verses[Math.min(lastViewedIndex, verses.length - 1)] ?? verses[0]) : null;

  return {
    verses,
    currentVerse,
    categorySelection,
    lastViewedIndex,
    isInitialLoading,
    isApiFetching: query.isFetching,
    fetchMore,
    saveLastViewedIndex: setLastViewedIndex,
  };
}
