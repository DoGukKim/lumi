import { supabase } from '@/shared/api';

import { ThemeVerseContent } from '../model/types';

export const PAGE_SIZE = 50;

export async function fetchThemeVerseContents(
  themeId: number | null,
  pageParam: number,
): Promise<ThemeVerseContent[]> {
  // Call RPC function for server-side random ordering
  const { data, error } = await supabase.rpc('get_random_theme_verses', {
    p_theme_id: themeId ?? null,
    p_limit: PAGE_SIZE,
  });

  if (error) {
    throw new Error(error.message);
  }

  if (!data || data.length === 0) {
    return [];
  }

  return data as ThemeVerseContent[];
}
