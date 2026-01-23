import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/src/api/supabase';

export interface Theme {
  id: number;
  name: string;
  slug: string;
}

async function fetchThemes(): Promise<Theme[]> {
  const { data, error } = await supabase
    .from('themes')
    .select('id, name, slug')
    .order('id', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export function useThemes() {
  return useQuery({
    queryKey: ['themes'],
    queryFn: fetchThemes,
    staleTime: 1000 * 60 * 60, // 1 hour - themes rarely change
  });
}
