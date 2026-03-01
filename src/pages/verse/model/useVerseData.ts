import { useCallback, useEffect, useMemo, useRef } from 'react';

import { CategorySelection, useCategorySettingStore } from '@/entities/category';
import { useLikedVerses, useVerses, useVersesViewStore, Verse } from '@/entities/verse';

export interface UseVerseDataReturn {
  verses: Verse[];
  categorySelection: CategorySelection;
  lastViewedIndex: number;
  currentVerse: Verse | null;
  isApiFetching: boolean;
  fetchMore: (index: number) => void;
  saveLastViewedIndex: (index: number) => void;
}

const PREFETCH_THRESHOLD = 5;

export function useVerseData(): UseVerseDataReturn {
  const { categorySelection } = useCategorySettingStore();
  const { lastViewedIndex, setLastViewedIndex } = useVersesViewStore();
  const likedVerses = useLikedVerses();
  const query = useVerses(categorySelection);

  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;

  const allVerses = useMemo(() => {
    return query.data.pages.flat();
  }, [query.data]);

  const verses = useMemo(() => {
    if (categorySelection === 'liked') {
      return likedVerses;
    }
    return allVerses;
  }, [categorySelection, likedVerses, allVerses]);

  const currentVerse =
    verses.length > 0 ? (verses[Math.min(lastViewedIndex, verses.length - 1)] ?? verses[0]) : null;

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
    const threshold = totalCount - PREFETCH_THRESHOLD;

    if (currentIndex >= threshold && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, []);

  return {
    verses,
    currentVerse,
    categorySelection,
    lastViewedIndex,
    isApiFetching: query.isFetchingNextPage,
    fetchMore,
    saveLastViewedIndex: setLastViewedIndex,
  };
}
