import { useSuspenseQuery } from '@tanstack/react-query';

import { fetchCategories } from '../api/fetchCategories';
import { categoryKeys } from '../api/queryKeys';

export function useCategories() {
  return useSuspenseQuery({
    queryKey: categoryKeys.list(),
    queryFn: fetchCategories,
    staleTime: 1000 * 60 * 60, // 1 hour - categories rarely change
  });
}
