import {
  InfiniteData,
  infiniteQueryOptions,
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
  'queryKey' | 'queryFn' | 'initialPageParam' | 'getNextPageParam' | 'staleTime' | 'gcTime'
>;

type categoryId = number | 'all' | 'liked';

export const verseQueryOptions = (categoryId: categoryId) =>
  infiniteQueryOptions({
    queryKey: verseKeys.list(categoryId),
    queryFn: ({ pageParam }) =>
      fetchCategoryVerseContents(
        categoryId === 'liked' || categoryId === 'all' ? null : categoryId,
        pageParam,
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

export function useCategoryVerses(categoryId: categoryId, options?: UseCategoryVersesOptions) {
  return useInfiniteQuery({
    ...verseQueryOptions(categoryId),
    ...options,
  });
}

export const verseQueries = {
  useCategoryVerses,
};
