import { create } from 'zustand';

import { VerseCategoryFilter } from './types';

interface VerseCategoryState {
  filter: VerseCategoryFilter;
  setFilter: (filter: VerseCategoryFilter) => void;
}

export const useVerseCategoryStore = create<VerseCategoryState>()((set) => ({
  filter: 'all',
  setFilter: (filter: VerseCategoryFilter) => set({ filter }),
}));
