import {
  QueryClient,
  queryOptions,
  useSuspenseQuery,
  UseSuspenseQueryOptions,
} from '@tanstack/react-query';

import { Category } from '../model/types';
import { fetchCategories } from './fetchCategories';
import { categoryKeys } from './queryKeys';

const categoryQueryOptions = () =>
  queryOptions({
    queryKey: categoryKeys.list(),
    queryFn: fetchCategories,
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60,
  });

type UseCategoriesOptions = Omit<
  UseSuspenseQueryOptions<Category[], Error, Category[], ReturnType<typeof categoryKeys.list>>,
  'queryKey' | 'queryFn' | 'staleTime' | 'gcTime'
>;

export function useCategories(options?: UseCategoriesOptions) {
  return useSuspenseQuery({
    ...categoryQueryOptions(),
    ...options,
  });
}

function prefetchCategories(queryClient: QueryClient) {
  return queryClient.prefetchQuery(categoryQueryOptions());
}

export const categoryQueries = {
  useCategories,
  prefetchCategories,
};
