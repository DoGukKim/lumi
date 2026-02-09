import { QueryClient, useSuspenseQuery, UseSuspenseQueryOptions } from '@tanstack/react-query';

import { Category } from '../model/types';
import { fetchCategories } from './fetchCategories';
import { categoryKeys } from './queryKeys';

type UseCategoriesOptions = Omit<
  UseSuspenseQueryOptions<Category[], Error, Category[], ReturnType<typeof categoryKeys.list>>,
  'queryKey' | 'queryFn' | 'staleTime' | 'gcTime'
>;

export function useCategories(options?: UseCategoriesOptions) {
  return useSuspenseQuery({
    queryKey: categoryKeys.list(),
    queryFn: fetchCategories,
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60,
    ...options,
  });
}

function prefetchCategories(queryClient: QueryClient) {
  return queryClient.prefetchQuery({
    queryKey: categoryKeys.list(),
    queryFn: fetchCategories,
    staleTime: 1000 * 60 * 60,
  });
}

export const categoryQueries = {
  useCategories,
  prefetchCategories,
};
