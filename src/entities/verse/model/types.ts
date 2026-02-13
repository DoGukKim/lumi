import { z } from 'zod';

export const CategoryVerseSchema = z.object({
  id: z.number(),
  content: z.string(),
  book_name: z.string(),
  chapter: z.number(),
  verse: z.number(),
  category_ids: z.array(z.number()),
  book_id: z.number(),
});
export type CategoryVerse = z.infer<typeof CategoryVerseSchema>;
