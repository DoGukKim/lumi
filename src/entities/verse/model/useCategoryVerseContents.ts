import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';

import { fetchCategoryVerseContents, PAGE_SIZE } from '../api/fetchVerses';
import { verseKeys } from '../api/queryKeys';

export function useCategoryVerseContents(categoryId?: number | null) {
  const query = useInfiniteQuery({
    queryKey: verseKeys.list(categoryId ?? null),
    queryFn: ({ pageParam }) => fetchCategoryVerseContents(categoryId ?? null, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.length < PAGE_SIZE) {
        return undefined;
      }
      return allPages.length;
    },
    staleTime: 0, // Always fetch fresh random data
    gcTime: 0, // Don't keep cache when unmounted (prevents showing old data)
    meta: { persist: false }, // Disable persistence for this query
    placeholderData: keepPreviousData,
  });

  // Flatten all pages into a single array
  const allVerses = useMemo(() => {
    return query.data?.pages.flat() ?? [];
  }, [query.data?.pages]);

  // Function to fetch more when near the end
  const fetchMoreIfNeeded = useCallback(
    (currentIndex: number) => {
      const threshold = allVerses.length - 5; // Fetch more when 5 items from end
      if (currentIndex >= threshold && query.hasNextPage && !query.isFetchingNextPage) {
        query.fetchNextPage();
      }
    },
    [allVerses.length, query],
  );

  return {
    verses: allVerses,
    isLoading: query.isLoading,
    isError: query.isError,
    fetchMoreIfNeeded,
    isFetchingMore: query.isFetchingNextPage,
    isFetching: query.isFetching,
  };
}
