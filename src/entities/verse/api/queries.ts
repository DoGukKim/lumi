import {
  InfiniteData,
  keepPreviousData,
  useInfiniteQuery,
  UseInfiniteQueryOptions,
} from '@tanstack/react-query';

import { CategoryVerse } from '../model/types';
import { fetchCategoryVerseContents, PAGE_SIZE, PageParam } from './fetchVerses';
import { verseKeys } from './queryKeys';

type UseCategoryVersesOptions = Omit<
  UseInfiniteQueryOptions<
    CategoryVerse[],
    Error,
    InfiniteData<CategoryVerse[], PageParam>,
    ReturnType<typeof verseKeys.list>,
    PageParam
  >,
  'queryKey' | 'queryFn' | 'initialPageParam' | 'getNextPageParam'
>;

export function useCategoryVerses(categoryId: number | null, options?: UseCategoryVersesOptions) {
  return useInfiniteQuery({
    queryKey: verseKeys.list(categoryId),
    queryFn: ({ pageParam }) => fetchCategoryVerseContents(categoryId, pageParam),
    initialPageParam: { pageIndex: 0, seed: Math.random().toString() } as PageParam,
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
    ...options,
  });
}

export const verseQueries = {
  useCategoryVerses,
};
