import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { CategorySelection } from './types';

interface CategorySettingState {
  categorySelection: CategorySelection;
  setCategorySelection: (selection: CategorySelection) => void;
}

export const useCategorySettingStore = create<CategorySettingState>()(
  persist(
    (set) => ({
      categorySelection: 'all',
      setCategorySelection: (selection: CategorySelection) => set({ categorySelection: selection }),
    }),
    {
      name: 'lume.storage.category-setting',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
