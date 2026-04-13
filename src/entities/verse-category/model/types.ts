import { z } from 'zod';

export const VerseCategorySchema = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string(),
});

export type VerseCategory = z.infer<typeof VerseCategorySchema>;

export type VerseCategoryFilter = 'all' | 'liked' | number;
