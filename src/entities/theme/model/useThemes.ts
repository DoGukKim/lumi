import { useQuery } from '@tanstack/react-query';

import { fetchThemes } from '../api/fetchThemes';

export function useThemes() {
  return useQuery({
    queryKey: ['themes'],
    queryFn: fetchThemes,
    staleTime: 1000 * 60 * 60, // 1 hour - themes rarely change
  });
}
