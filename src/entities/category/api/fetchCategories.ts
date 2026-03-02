import { z } from 'zod';

import { AppError, parseResponse, supabase } from '@/shared';

import { type Category, type CategoryId } from '../model';

export const CategoryResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string(),
});

function toCategory(dto: z.infer<typeof CategoryResponseSchema>): Category {
  return {
    id: dto.id as CategoryId,
    name: dto.name,
    slug: dto.slug,
  };
}

export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('id, name, slug')
    .order('sort_order', { ascending: true });

  if (error) {
    throw new AppError(error.message, error.code, error);
  }

  const dtos = parseResponse(z.array(CategoryResponseSchema), data ?? [], 'fetchCategories');
  return dtos.map(toCategory);
}
