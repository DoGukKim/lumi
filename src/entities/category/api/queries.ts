import { queryOptions } from '@tanstack/react-query';

import { fetchCategories } from './fetchCategories';
import { categoryKeys } from './queryKeys';

function list() {
  return queryOptions({
    queryKey: categoryKeys.list(),
    queryFn: fetchCategories,
    staleTime: 1000 * 60 * 60, // 1 hour - categories rarely change
  });
}

export const categoryQueries = {
  list,
};
