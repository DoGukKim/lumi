import { z } from 'zod';

import { AppError, parseResponse, supabase } from '@/shared';

import { Verse } from '../model';

export const PAGE_SIZE = 50;

export interface PageParam {
  pageIndex: number;
  seed: string;
}

const VerseResponseSchema = z.object({
  id: z.number(),
  content: z.string(),
  book_name: z.string(),
  chapter: z.number(),
  verse: z.number(),
  book_id: z.number(),
});

function toVerse(dto: z.infer<typeof VerseResponseSchema>): Verse {
  return {
    id: dto.id,
    content: dto.content,
    bookName: dto.book_name,
    chapter: dto.chapter,
    verse: dto.verse,
    bookId: dto.book_id,
  };
}

export async function fetchCategoryVerseContents(
  categoryId: number | null,
  pageParam: PageParam,
  signal?: AbortSignal,
): Promise<Verse[]> {
  const offset = pageParam.pageIndex * PAGE_SIZE;

  const rpc = supabase.rpc('get_category_verses_random_paginated', {
    p_category_id: categoryId ?? null,
    p_limit: PAGE_SIZE,
    p_offset: offset,
    p_seed: pageParam.seed,
  });

  const { data, error } = await (signal ? rpc.abortSignal(signal) : rpc);

  if (error) {
    throw new AppError(error.message, error.code, error);
  }

  return parseResponse(z.array(VerseResponseSchema), data ?? [], 'fetchCategoryVerseContents').map(
    toVerse,
  );
}
