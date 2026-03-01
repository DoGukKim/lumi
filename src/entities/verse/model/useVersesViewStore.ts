import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface VersesViewState {
  lastViewedIndex: number;
  setLastViewedIndex: (index: number) => void;
}

export const useVersesViewStore = create<VersesViewState>()(
  persist(
    (set) => ({
      lastViewedIndex: 0,
      setLastViewedIndex: (index: number) => set({ lastViewedIndex: index }),
    }),
    {
      name: 'lumi.storage.category-verses-view',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
