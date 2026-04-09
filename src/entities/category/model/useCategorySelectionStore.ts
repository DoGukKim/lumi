import { create } from 'zustand';

import { CategorySelection } from './types';

interface CategorySelectionState {
  categorySelection: CategorySelection;
  setCategorySelection: (selection: CategorySelection) => void;
}

export const useCategorySelectionStore = create<CategorySelectionState>()((set) => ({
  categorySelection: 'all',
  setCategorySelection: (selection: CategorySelection) => set({ categorySelection: selection }),
}));
