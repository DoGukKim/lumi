import { useInfiniteQuery } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';

import { verseQueries } from '../api/queries';

export function useCategoryVerseContents(
  categoryId?: number | null,
  options?: { enabled?: boolean },
) {
  const query = useInfiniteQuery({
    ...verseQueries.list(categoryId ?? null),
    enabled: options?.enabled,
  });

  const allVerses = useMemo(() => {
    return query.data?.pages.flat() ?? [];
  }, [query.data?.pages]);

  const fetchMoreIfNeeded = useCallback(
    (currentIndex: number) => {
      const threshold = allVerses.length - 5;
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
