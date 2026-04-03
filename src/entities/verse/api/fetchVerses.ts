import { z } from 'zod';

import { AppError, parseResponse, supabase } from '@/shared';

import { Verse } from '../model';

export const PAGE_SIZE = 50;

export interface PaginationParam {
  pageIndex: number;
  seed: string;
}

const VerseDtoSchema = z.object({
  id: z.number(),
  content: z.string(),
  book_name: z.string(),
  chapter: z.number(),
  verse: z.number(),
  book_id: z.number(),
});

function toVerse(dto: z.infer<typeof VerseDtoSchema>): Verse {
  return {
    id: dto.id,
    content: dto.content,
    bookName: dto.book_name,
    chapter: dto.chapter,
    verse: dto.verse,
    bookId: dto.book_id,
  };
}

export async function fetchCategoryVerses(
  categoryId: number | null,
  paginationParam: PaginationParam,
  signal: AbortSignal,
): Promise<Verse[]> {
  const offset = paginationParam.pageIndex * PAGE_SIZE;

  const { data, error } = await supabase
    .rpc('get_category_verses_random_paginated', {
      p_category_id: categoryId,
      p_limit: PAGE_SIZE,
      p_offset: offset,
      p_seed: paginationParam.seed,
    })
    .abortSignal(signal);

  if (error) {
    throw new AppError(error.message, error.code, error);
  }

  return parseResponse(z.array(VerseDtoSchema), data ?? [], 'fetchCategoryVerses').map(toVerse);
}
