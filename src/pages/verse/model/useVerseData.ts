import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { create } from 'zustand';

import { CategorySelection, useCategorySelectionStore } from '@/entities/category';
import { useLikedVerses, Verse, verseQueries, VerseSchema } from '@/entities/verse';
import { useVerseDisplayStore } from '@/features/verse-swipe';

const useNotificationVerseStore = create<{
  verse: Verse | null;
  setVerse: (verse: Verse | null) => void;
}>()((set) => ({
  verse: null,
  setVerse: (verse) => set({ verse }),
}));

export interface UseVerseDataReturn {
  verses: Verse[];
  categorySelection: CategorySelection;
  currentVerse: Verse | null;
  isApiFetching: boolean;
  fetchMore: (index: number) => void;
}

const PREFETCH_THRESHOLD = 5;

export function useVerseData(): UseVerseDataReturn {
  const { categorySelection } = useCategorySelectionStore();
  const displayedIndex = useVerseDisplayStore((s) => s.displayedIndex);
  const setDisplayedIndex = useVerseDisplayStore((s) => s.setDisplayedIndex);

  const { notificationVerse: notificationVerseParam } = useLocalSearchParams<{
    notificationVerse?: string;
  }>();

  const notificationVerse = useNotificationVerseStore((s) => s.verse);
  const setNotificationVerse = useNotificationVerseStore((s) => s.setVerse);

  const lastProcessedParam = useRef<string | null>(null);
  const prevCategoryRef = useRef(categorySelection);

  useEffect(() => {
    if (notificationVerseParam && notificationVerseParam !== lastProcessedParam.current) {
      lastProcessedParam.current = notificationVerseParam;
      try {
        const parsed = VerseSchema.safeParse(JSON.parse(notificationVerseParam));
        if (parsed.success) {
          setNotificationVerse(parsed.data);
          setDisplayedIndex(0);
        }
      } catch {
        // Invalid JSON — ignore
      }
    }
  }, [notificationVerseParam, setNotificationVerse, setDisplayedIndex]);

  useEffect(() => {
    if (prevCategoryRef.current !== categorySelection) {
      prevCategoryRef.current = categorySelection;
      setNotificationVerse(null);
    }
  }, [categorySelection, setNotificationVerse]);

  const likedVerses = useLikedVerses();
  const query = verseQueries.useVerses(categorySelection);

  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;

  const allVerses = useMemo(() => {
    return query.data.pages.flat();
  }, [query.data]);

  const verses = useMemo(() => {
    const base = categorySelection === 'liked' ? likedVerses : allVerses;
    if (notificationVerse) {
      return [notificationVerse, ...base.filter((v) => v.id !== notificationVerse.id)];
    }
    return base;
  }, [categorySelection, likedVerses, allVerses, notificationVerse]);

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
    categorySelection,
    isApiFetching: query.isFetchingNextPage,
    fetchMore,
  };
}
