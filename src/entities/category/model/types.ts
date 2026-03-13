import { z } from 'zod';

import { type Brand } from '@/shared';

export type CategoryId = Brand<number, 'CategoryId'>;

export const CategorySchema = z.object({
  id: z.number().transform((n): CategoryId => n as CategoryId),
  name: z.string(),
  slug: z.string(),
});

export type Category = z.infer<typeof CategorySchema>;

export type CategorySelection = 'all' | 'liked' | CategoryId;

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
