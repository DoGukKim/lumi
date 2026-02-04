import { supabase } from '@/shared/api';
import { AppError } from '@/shared/lib/errors';

import { CategoryVerse } from '../model/types';

export const PAGE_SIZE = 300;

export async function fetchCategoryVerseContents(
  categoryId: number | null,
  pageParam: number,
): Promise<CategoryVerse[]> {
  // Call RPC function for server-side random ordering
  const { data, error } = await supabase.rpc('get_random_category_verses', {
    p_category_id: categoryId ?? null,
    p_limit: PAGE_SIZE,
  });

  if (error) {
    throw new AppError(error.message, error.code, error);
  }

  if (!data || data.length === 0) {
    return [];
  }

  return data as CategoryVerse[];
}
