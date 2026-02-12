import { create } from 'zustand';

import { CategorySelection } from './types';

interface CategorySettingState {
  categorySelection: CategorySelection;
  setCategorySelection: (selection: CategorySelection) => void;
}

export const useCategorySettingStore = create<CategorySettingState>()((set) => ({
  categorySelection: 'all',
  setCategorySelection: (selection: CategorySelection) => set({ categorySelection: selection }),
}));
