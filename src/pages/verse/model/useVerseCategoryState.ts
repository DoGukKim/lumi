import { useCallback } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { Category } from '@/entities/category';
import { useCategorySettingStore } from '@/entities/verse';

export function useVerseCategoryState() {
  // Category selection state (restore from store)
  const { categorySelection, setCategorySelection } = useCategorySettingStore(
    useShallow((state) => ({
      categorySelection: state.categorySelection,
      setCategorySelection: state.setCategorySelection,
    })),
  );

  // 기본 카테고리 선택 핸들러 (모든 주제)
  const handleAllCategorySelect = useCallback(() => {
    setCategorySelection('all');
  }, [setCategorySelection]);

  // 마음에 새긴 말씀 선택 핸들러
  const handleLikedCategorySelect = useCallback(() => {
    setCategorySelection('liked');
  }, [setCategorySelection]);

  // 일반 카테고리 선택 핸들러
  const handleCategorySelect = useCallback(
    (category: Category | null) => {
      if (!category) {
        setCategorySelection('all');
      } else {
        setCategorySelection(category.id);
      }
    },
    [setCategorySelection],
  );

  // 선택 상태 체크 헬퍼
  const isAllSelected = categorySelection === 'all';
  const isLikedSelected = categorySelection === 'liked';
  const isCategorySelected = useCallback(
    (id: number) => categorySelection === id,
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
