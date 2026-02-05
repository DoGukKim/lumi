import { useSuspenseQuery } from '@tanstack/react-query';

import { categoryQueries } from '../api/queries';

export function useCategories() {
  return useSuspenseQuery(categoryQueries.list());
}
