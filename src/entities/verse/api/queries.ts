import { infiniteQueryOptions, keepPreviousData } from '@tanstack/react-query';

import { fetchCategoryVerseContents, PAGE_SIZE } from './fetchVerses';
import { verseKeys } from './queryKeys';

function list(categoryId: number | null) {
  return infiniteQueryOptions({
    queryKey: verseKeys.list(categoryId),
    queryFn: ({ pageParam }) => fetchCategoryVerseContents(categoryId, pageParam),
    initialPageParam: { pageIndex: 0, seed: Math.random().toString() },
    getNextPageParam: (lastPage, _allPages, lastPageParam) => {
      if (lastPage.length < PAGE_SIZE) {
        return { pageIndex: 0, seed: Math.random().toString() };
      }
      return { pageIndex: lastPageParam.pageIndex + 1, seed: lastPageParam.seed };
    },
    staleTime: 0,
    gcTime: 0,
    meta: { persist: false },
    placeholderData: keepPreviousData,
  });
}

export const verseQueries = {
  list,
};
