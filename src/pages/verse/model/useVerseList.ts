import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef } from 'react';

import { CategorySelection } from '@/entities/category';
import { useCategoryVerses, useLikedVerses, verseKeys } from '@/entities/verse';

export function useVerseList(categorySelection: CategorySelection) {
  const queryClient = useQueryClient();

  // liked 모드 진입 시 'all' 쿼리 캐시 리셋 → 복귀 시 새 랜덤 시드로 refetch
  useEffect(() => {
    if (categorySelection === 'liked') {
      queryClient.removeQueries({ queryKey: verseKeys.list(null) });
    }
  }, [categorySelection, queryClient]);

  // 좋아요한 구절 목록
  const likedVerses = useLikedVerses();

  // API에서 가져올 categoryId (all 또는 특정 카테고리일 때만)
  const apiCategoryId = useMemo(() => {
    if (categorySelection === 'all') return null;
    if (typeof categorySelection === 'number') return categorySelection;
    return null; // liked일 경우 API 호출 안 함
  }, [categorySelection]);

  // API로 구절 가져오기
  const query = useCategoryVerses(apiCategoryId, {
    enabled: categorySelection !== 'liked',
  });

  const allVerses = useMemo(() => {
    return query.data?.pages.flat() ?? [];
  }, [query.data]);

  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;

  // Ref pattern to decouple fetchMore callback from changing dependencies
  // This prevents the 'fetchMore' function reference from changing on every new verse
  const fetchStateRef = useRef({
    totalCount: allVerses.length,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  });

  // Update logic ref on every render
  useEffect(() => {
    fetchStateRef.current = {
      totalCount: allVerses.length,
      hasNextPage,
      isFetchingNextPage,
      fetchNextPage,
    };
  });

  const fetchMoreIfNeeded = useCallback((currentIndex: number) => {
    const { totalCount, hasNextPage, isFetchingNextPage, fetchNextPage } = fetchStateRef.current;
    const threshold = totalCount - 5;

    if (currentIndex >= threshold && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, []);

  // 로딩 상태 (처음 데이터가 아예 없을 때만 풀스크린 로딩)
  const isInitialLoading =
    categorySelection !== 'liked' && query.isLoading && allVerses.length === 0;

  // Memoized verses list (데이터 소스 분기)
  const verses = useMemo(() => {
    if (categorySelection === 'liked') {
      // 마음에 새긴 말씀: 로컬 저장소에서 가져오기
      return likedVerses;
    }
    // 모든 주제 또는 특정 카테고리: API에서 가져오기
    return allVerses;
  }, [categorySelection, likedVerses, allVerses]);

  return {
    verses,
    likedVerses, // useVerseData에서 사용됨
    isInitialLoading,
    isApiFetching: query.isFetching,
    fetchMoreIfNeeded,
  };
}
