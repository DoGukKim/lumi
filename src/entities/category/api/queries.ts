import { useSuspenseQuery, UseSuspenseQueryOptions } from '@tanstack/react-query';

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
    staleTime: Infinity,
    gcTime: Infinity,
    ...options,
  });
}

export const categoryQueries = {
  useCategories,
};
