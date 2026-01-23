import { useInfiniteQuery } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';

import { supabase } from '@/src/api/supabase';

export interface ThemeVerseContent {
  id: number;
  content: string;
  book_name: string;
  chapter: number;
  verse: number;
  theme_id: number;
}

const PAGE_SIZE = 50;

async function fetchThemeVerseContents(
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

export function useThemeVerseContents(themeId?: number | null) {
  const query = useInfiniteQuery({
    queryKey: ['themeVerseContents', themeId ?? 'all'],
    queryFn: ({ pageParam }) => fetchThemeVerseContents(themeId ?? null, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      // If the last page has fewer items than PAGE_SIZE, we've reached the end
      if (lastPage.length < PAGE_SIZE) {
        return undefined;
      }
      return allPages.length;
    },
    staleTime: 1000 * 60 * 30, // 30 minutes
  });

  // Flatten all pages into a single array
  const allVerses = useMemo(() => {
    return query.data?.pages.flat() ?? [];
  }, [query.data?.pages]);

  // Function to fetch more when near the end
  const fetchMoreIfNeeded = useCallback(
    (currentIndex: number) => {
      const threshold = allVerses.length - 5; // Fetch more when 5 items from end
      if (currentIndex >= threshold && query.hasNextPage && !query.isFetchingNextPage) {
        query.fetchNextPage();
      }
    },
    [allVerses.length, query],
  );

  return {
    verses: allVerses,
    isLoading: query.isLoading,
    isError: query.isError,
    fetchMoreIfNeeded,
    isFetchingMore: query.isFetchingNextPage,
  };
}
