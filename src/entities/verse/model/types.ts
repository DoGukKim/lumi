import { z } from 'zod';

export const VerseSchema = z.object({
  id: z.number(),
  content: z.string(),
  bookName: z.string(),
  chapter: z.number(),
  verse: z.number(),
  bookId: z.number(),
});

export type Verse = z.infer<typeof VerseSchema>;
