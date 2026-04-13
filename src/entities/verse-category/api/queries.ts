import {
  QueryClient,
  queryOptions,
  useSuspenseQuery,
  UseSuspenseQueryOptions,
} from '@tanstack/react-query';

import { VerseCategory } from '../model/types';
import { fetchVerseCategories } from './fetchVerseCategories';
import { verseCategoryKeys } from './queryKeys';

const verseCategoryQueryOptions = () =>
  queryOptions({
    queryKey: verseCategoryKeys.list(),
    queryFn: fetchVerseCategories,
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60,
  });

type UseVerseCategoriesOptions = Omit<
  UseSuspenseQueryOptions<
    VerseCategory[],
    Error,
    VerseCategory[],
    ReturnType<typeof verseCategoryKeys.list>
  >,
  'queryKey' | 'queryFn' | 'staleTime' | 'gcTime'
>;

export function useVerseCategories(options?: UseVerseCategoriesOptions) {
  return useSuspenseQuery({
    ...verseCategoryQueryOptions(),
    ...options,
  });
}

function prefetchVerseCategories(queryClient: QueryClient) {
  return queryClient.prefetchQuery(verseCategoryQueryOptions());
}

export const verseCategoryQueries = {
  useVerseCategories,
  prefetchVerseCategories,
};
