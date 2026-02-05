import { useCallback, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { Category } from '@/entities/category';
import { useVerseSettingsStore } from '@/entities/verse';

/** 카테고리 선택 타입 */
export type CategorySelection =
  | { type: 'all' }
  | { type: 'liked' }
  | { type: 'category'; id: number };

export function useVerseCategoryState() {
  // Category selection state (restore from store)
  const { lastSelectedCategoryId, setLastSelectedCategoryId } = useVerseSettingsStore(
    useShallow((state) => ({
      lastSelectedCategoryId: state.lastSelectedCategoryId,
      setLastSelectedCategoryId: state.setLastSelectedCategoryId,
    })),
  );

  // 카테고리 선택 상태 (확장된 타입)
  const [categorySelection, setCategorySelectionState] = useState<CategorySelection>(() => {
    if (lastSelectedCategoryId === null) {
      return { type: 'all' };
    }
    return { type: 'category', id: lastSelectedCategoryId };
  });

  // Bottom sheet open state
  const [isBottomSheetOpen, setIsBottomSheetOpen] = useState(false);

  // setCategorySelection wrapper to persist to store
  const setCategorySelection = useCallback(
    (selection: CategorySelection) => {
      setCategorySelectionState(selection);
      if (selection.type === 'category') {
        setLastSelectedCategoryId(selection.id);
      } else {
        setLastSelectedCategoryId(null);
      }
    },
    [setLastSelectedCategoryId],
  );

  // 기본 카테고리 선택 핸들러 (모든 주제)
  const handleAllCategorySelect = useCallback(() => {
    setCategorySelection({ type: 'all' });
    setIsBottomSheetOpen(false);
  }, [setCategorySelection]);

  // 마음에 새긴 말씀 선택 핸들러
  const handleLikedCategorySelect = useCallback(() => {
    setCategorySelection({ type: 'liked' });
    setIsBottomSheetOpen(false);
  }, [setCategorySelection]);

  // 일반 카테고리 선택 핸들러
  const handleCategorySelect = useCallback(
    (category: Category | null) => {
      if (!category) {
        setCategorySelection({ type: 'all' });
      } else {
        setCategorySelection({ type: 'category', id: category.id });
      }
      setIsBottomSheetOpen(false);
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
    isBottomSheetOpen,
    setIsBottomSheetOpen,
    handleAllCategorySelect,
    handleLikedCategorySelect,
    handleCategorySelect,
    isAllSelected,
    isLikedSelected,
    isCategorySelected,
  };
}
