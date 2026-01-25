import { supabase } from '@/shared/api';

import { CategoryVerseContent } from '../model/types';

export const PAGE_SIZE = 50;

export async function fetchCategoryVerseContents(
  categoryId: number | null,
  pageParam: number,
): Promise<CategoryVerseContent[]> {
  // Call RPC function for server-side random ordering
  const { data, error } = await supabase.rpc('get_random_category_verses', {
    p_category_id: categoryId ?? null,
    p_limit: PAGE_SIZE,
  });

  if (error) {
    throw new Error(error.message);
  }

  if (!data || data.length === 0) {
    return [];
  }

  return data as CategoryVerseContent[];
}
