import { useMemo } from 'react';

import { CategoryVerse, useCategoryVerseContents, useLikedVerses } from '@/entities/verse';

import { CategorySelection } from './useVerseCategoryState';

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
    if (categorySelection.type === 'all') return null;
    if (categorySelection.type === 'category') return categorySelection.id;
    return null; // liked일 경우 API 호출 안 함
  }, [categorySelection]);

  // API로 구절 가져오기 (liked가 아닐 때만 사용)
  const {
    verses: apiVerseContents,
    isLoading: isApiLoading,
    isFetching: isApiFetching,
    fetchMoreIfNeeded,
  } = useCategoryVerseContents(categorySelection.type !== 'liked' ? apiCategoryId : null, {
    enabled: categorySelection.type !== 'liked',
  });

  // 로딩 상태 (처음 데이터가 아예 없을 때만 풀스크린 로딩)
  const isInitialLoading =
    categorySelection.type !== 'liked' && isApiLoading && apiVerseContents.length === 0;

  // Memoized verses list (데이터 소스 분기)
  const verses = useMemo(() => {
    if (categorySelection.type === 'liked') {
      // 마음에 새긴 말씀: 로컬 저장소에서 가져오기
      return likedVerses;
    }
    // 모든 주제 또는 특정 카테고리: API에서 가져오기
    if (apiVerseContents && apiVerseContents.length > 0) {
      return apiVerseContents;
    }
    return [FALLBACK_VERSE];
  }, [categorySelection.type, likedVerses, apiVerseContents]);

  return {
    verses,
    likedVerses, // useVerseData에서 사용됨
    isInitialLoading,
    isApiFetching,
    fetchMoreIfNeeded,
  };
}
