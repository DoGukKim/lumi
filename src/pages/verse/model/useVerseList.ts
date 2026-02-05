import { useCallback, useMemo } from 'react';

import { CategorySelection } from '@/entities/category';
import { CategoryVerse, useCategoryVerses, useLikedVerses } from '@/entities/verse';

export const FALLBACK_VERSE: CategoryVerse = {
  id: 0,
  content: '두려워 말라 내가 너와 함께 함이니라',
  book_name: '이사야',
  chapter: 41,
  verse: 10,
  category_ids: [1],
  book_id: 23,
};

export function useVerseList(categorySelection: CategorySelection) {
  // 좋아요한 구절 목록
  const likedVerses = useLikedVerses();

  // API에서 가져올 categoryId (all 또는 특정 카테고리일 때만)
  const apiCategoryId = useMemo(() => {
    if (categorySelection === 'all') return null;
    if (typeof categorySelection === 'number') return categorySelection;
    return null; // liked일 경우 API 호출 안 함
  }, [categorySelection]);

  // API로 구절 가져오기 (liked가 아닐 때만 사용)
  const query = useCategoryVerses(categorySelection !== 'liked' ? apiCategoryId : null, {
    enabled: categorySelection !== 'liked',
  });

  const allVerses = useMemo(() => {
    return query.data?.pages.flat() ?? [];
  }, [query.data]);

  const fetchMoreIfNeeded = useCallback(
    (currentIndex: number) => {
      const threshold = allVerses.length - 5;
      if (currentIndex >= threshold && query.hasNextPage && !query.isFetchingNextPage) {
        query.fetchNextPage();
      }
    },
    [allVerses.length, query],
  );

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
    if (allVerses && allVerses.length > 0) {
      return allVerses;
    }
    return [FALLBACK_VERSE];
  }, [categorySelection, likedVerses, allVerses]);

  return {
    verses,
    likedVerses, // useVerseData에서 사용됨
    isInitialLoading,
    isApiFetching: query.isFetching,
    fetchMoreIfNeeded,
  };
}
