import { useCallback, useEffect, useMemo, useRef } from 'react';

import { useLikedVerses, Verse, verseQueries } from '@/entities/verse';
import { useVerseCategoryStore, VerseCategoryFilter } from '@/entities/verse-category';
import { useVerseDisplayStore } from '@/features/swipe-verse';

import { useNotificationVerse } from './useNotificationVerse';

export interface UseVerseDataReturn {
  verses: Verse[];
  verseCategoryFilter: VerseCategoryFilter;
  currentVerse: Verse | null;
  isApiFetching: boolean;
  fetchMore: (index: number) => void;
}

const PREFETCH_THRESHOLD = 5;

export function useVerseData(): UseVerseDataReturn {
  const { filter: verseCategoryFilter } = useVerseCategoryStore();
  const displayedIndex = useVerseDisplayStore((s) => s.displayedIndex);

  const notificationVerse = useNotificationVerse(verseCategoryFilter);

  const likedVerses = useLikedVerses();
  const query = verseQueries.useVerses(verseCategoryFilter);

  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;

  const allVerses = useMemo(() => {
    return query.data.pages.flat();
  }, [query.data]);

  const verses = useMemo(() => {
    const base = verseCategoryFilter === 'liked' ? likedVerses : allVerses;

    if (notificationVerse) {
      return [notificationVerse, ...base.filter((v) => v.id !== notificationVerse.id)];
    }

    return base;
  }, [verseCategoryFilter, likedVerses, allVerses, notificationVerse]);

  const currentVerse =
    verses.length > 0 ? (verses[Math.min(displayedIndex, verses.length - 1)] ?? verses[0]) : null;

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
    verseCategoryFilter,
    isApiFetching: query.isFetchingNextPage,
    fetchMore,
  };
}
