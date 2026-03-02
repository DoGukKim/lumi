import {
  InfiniteData,
  infiniteQueryOptions,
  useSuspenseInfiniteQuery,
  UseSuspenseInfiniteQueryOptions,
} from '@tanstack/react-query';

import type { Brand } from '@/shared';

import { Verse } from '../model/types';
import { fetchCategoryVerseContents, PAGE_SIZE, PageParam } from './fetchVerses';
import { verseKeys } from './queryKeys';

type CategoryId = Brand<number, 'CategoryId'>;
type VerseQueryCategory = 'all' | 'liked' | CategoryId;

type UseVersesOptions = Omit<
  UseSuspenseInfiniteQueryOptions<
    Verse[],
    Error,
    InfiniteData<Verse[], PageParam>,
    ReturnType<typeof verseKeys.list>,
    PageParam
  >,
  'queryKey' | 'queryFn' | 'initialPageParam' | 'getNextPageParam' | 'staleTime' | 'gcTime'
>;

const verseQueryOptions = (categoryId: VerseQueryCategory) =>
  infiniteQueryOptions({
    queryKey: verseKeys.list(categoryId),
    queryFn: ({ pageParam, signal }) =>
      fetchCategoryVerseContents(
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
