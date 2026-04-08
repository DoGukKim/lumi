import { z } from 'zod';

export const VerseSchema = z.object({
  id: z.number(),
  bookId: z.number(),
  bookName: z.string(),
  chapter: z.number(),
  verse: z.number(),
  content: z.string(),
});

export type Verse = z.infer<typeof VerseSchema>;
