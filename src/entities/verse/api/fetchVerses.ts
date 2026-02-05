import { supabase } from '@/shared/api';
import { AppError } from '@/shared/lib/errors';

import { CategoryVerse } from '../model/types';

export const PAGE_SIZE = 50;

export interface PageParam {
  pageIndex: number;
  seed: string;
}

export async function fetchCategoryVerseContents(
  categoryId: number | null,
  pageParam: PageParam,
): Promise<CategoryVerse[]> {
  const offset = pageParam.pageIndex * PAGE_SIZE;

  const { data, error } = await supabase.rpc('get_category_verses_random_paginated', {
    p_category_id: categoryId ?? null,
    p_limit: PAGE_SIZE,
    p_offset: offset,
    p_seed: pageParam.seed,
  });

  if (error) {
    throw new AppError(error.message, error.code, error);
  }

  if (!data || data.length === 0) {
    return [];
  }

  return data as CategoryVerse[];
}
