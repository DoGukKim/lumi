import { useInfiniteQuery } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';

import { fetchCategoryVerseContents, PAGE_SIZE } from '../api/fetchVerses';

export function useCategoryVerseContents(categoryId?: number | null) {
  const query = useInfiniteQuery({
    queryKey: ['categoryVerseContents', categoryId ?? 'all'],
    queryFn: ({ pageParam }) => fetchCategoryVerseContents(categoryId ?? null, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      // If the last page has fewer items than PAGE_SIZE, we've reached the end
      if (lastPage.length < PAGE_SIZE) {
        return undefined;
      }
      return allPages.length;
    },
    staleTime: 1000 * 60 * 30, // 30 minutes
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
  };
}
