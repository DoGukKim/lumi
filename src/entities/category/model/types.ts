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
