import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { CategorySelection } from './types';

interface VerseSettingsState {
  lastViewedIndex: number;
  categorySelection: CategorySelection;
  setLastViewedIndex: (index: number) => void;
  setCategorySelection: (selection: CategorySelection) => void;
}

export const useVerseSettingsStore = create<VerseSettingsState>()(
  persist(
    (set) => ({
      lastViewedIndex: 0,
      categorySelection: { type: 'all' },
      setLastViewedIndex: (index: number) => set({ lastViewedIndex: index }),
      setCategorySelection: (selection: CategorySelection) => set({ categorySelection: selection }),
    }),
    {
      name: 'lume.storage.verse-settings',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
