import { AppError, supabase } from '@/shared';

import { Category } from '../model';

export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('id, name, slug')
    .order('sort_order', { ascending: true });

  if (error) {
    throw new AppError(error.message, error.code, error);
  }

  return data ?? [];
}
