import { useCallback } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { Category } from '@/entities/category';
import { useVerseSettingsStore } from '@/entities/verse';
import { CategorySelection } from '@/entities/verse/model/types';

export type { CategorySelection };

export function useVerseCategoryState() {
  // Category selection state (restore from store)
  const { categorySelection, setCategorySelection } = useVerseSettingsStore(
    useShallow((state) => ({
      categorySelection: state.categorySelection,
      setCategorySelection: state.setCategorySelection,
    })),
  );

  // 기본 카테고리 선택 핸들러 (모든 주제)
  const handleAllCategorySelect = useCallback(() => {
    setCategorySelection({ type: 'all' });
  }, [setCategorySelection]);

  // 마음에 새긴 말씀 선택 핸들러
  const handleLikedCategorySelect = useCallback(() => {
    setCategorySelection({ type: 'liked' });
  }, [setCategorySelection]);

  // 일반 카테고리 선택 핸들러
  const handleCategorySelect = useCallback(
    (category: Category | null) => {
      if (!category) {
        setCategorySelection({ type: 'all' });
      } else {
        setCategorySelection({ type: 'category', id: category.id });
      }
    },
    [setCategorySelection],
  );

  // 선택 상태 체크 헬퍼
  const isAllSelected = categorySelection.type === 'all';
  const isLikedSelected = categorySelection.type === 'liked';
  const isCategorySelected = useCallback(
    (id: number) => categorySelection.type === 'category' && categorySelection.id === id,
    [categorySelection],
  );

  return {
    categorySelection,
    handleAllCategorySelect,
    handleLikedCategorySelect,
    handleCategorySelect,
    isAllSelected,
    isLikedSelected,
    isCategorySelected,
  };
}
