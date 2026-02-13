import { z } from 'zod';

export const CategorySchema = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string(),
});
export type Category = z.infer<typeof CategorySchema>;

/** 카테고리 선택 타입: 'all' = 전체, 'liked' = 좋아요, number = 특정 카테고리 ID */
export type CategorySelection = 'all' | 'liked' | number;
