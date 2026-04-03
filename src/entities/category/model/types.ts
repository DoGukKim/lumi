import { z } from 'zod';

export const CategorySchema = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string(),
});

export type Category = z.infer<typeof CategorySchema>;

export type CategorySelection = 'all' | 'liked' | number;

export const LOCKED_CATEGORY_SLUGS: ReadonlySet<string> = new Set([
  'burnout',
  'finance',
  'temptation',
  'patience',
  'anger',
  'hope',
  'sadness',
  'courage',
  'gratitude',
]);

export function isLockedCategory(slug: string): boolean {
  return LOCKED_CATEGORY_SLUGS.has(slug);
}
