import {
  InfiniteData,
  infiniteQueryOptions,
  useSuspenseInfiniteQuery,
  UseSuspenseInfiniteQueryOptions,
} from '@tanstack/react-query';

import { Verse } from '../model/types';
import { fetchCategoryVerses, PAGE_SIZE, PaginationParam } from './fetchVerses';
import { verseKeys, type VerseQueryCategory } from './queryKeys';

type UseVersesOptions = Omit<
  UseSuspenseInfiniteQueryOptions<
    Verse[],
    Error,
    InfiniteData<Verse[], PaginationParam>,
    ReturnType<typeof verseKeys.list>,
    PaginationParam
  >,
  'queryKey' | 'queryFn' | 'initialPageParam' | 'getNextPageParam' | 'staleTime' | 'gcTime'
>;

const verseQueryOptions = (categoryId: VerseQueryCategory) =>
  infiniteQueryOptions({
    queryKey: verseKeys.list(categoryId),
    queryFn: ({ pageParam, signal }) =>
      fetchCategoryVerses(
        categoryId === 'liked' || categoryId === 'all' ? null : categoryId,
        pageParam,
        signal,
      ),
    initialPageParam: { pageIndex: 0, seed: Math.random().toString() },
    getNextPageParam: (lastPage, _allPages, lastPageParam) => {
      if (lastPage.length < PAGE_SIZE) {
        return { pageIndex: 0, seed: Math.random().toString() };
      }
      return { pageIndex: lastPageParam.pageIndex + 1, seed: lastPageParam.seed };
    },
    staleTime: 0,
    gcTime: 0,
  });

export function useVerses(categoryId: VerseQueryCategory, options?: UseVersesOptions) {
  return useSuspenseInfiniteQuery({
    ...verseQueryOptions(categoryId),
    ...options,
  });
}

export const verseQueries = {
  useVerses,
};
