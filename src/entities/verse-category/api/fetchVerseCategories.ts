import { z } from 'zod';

import { supabase } from '@/shared/api';
import { AppError } from '@/shared/lib/errors';
import { parseResponse } from '@/shared/lib/validation';

import { type VerseCategory } from '../model/types';

const VerseCategoryDtoSchema = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string(),
});

function toVerseCategory(dto: z.infer<typeof VerseCategoryDtoSchema>): VerseCategory {
  return {
    id: dto.id,
    name: dto.name,
    slug: dto.slug,
  };
}

export async function fetchVerseCategories(): Promise<VerseCategory[]> {
  const { data, error } = await supabase.rpc('get_categories');

  if (error) {
    throw new AppError(error.message, error.code, error);
  }

  return parseResponse(z.array(VerseCategoryDtoSchema), data ?? [], 'fetchVerseCategories').map(
    toVerseCategory,
  );
}
