import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface VerseSettingsState {
  lastViewedIndex: number;
  lastSelectedCategoryId: number | null;
  setLastViewedIndex: (index: number) => void;
  setLastSelectedCategoryId: (id: number | null) => void;
}

export const useVerseSettingsStore = create<VerseSettingsState>()(
  persist(
    (set) => ({
      lastViewedIndex: 0,
      lastSelectedCategoryId: null,
      setLastViewedIndex: (index: number) => set({ lastViewedIndex: index }),
      setLastSelectedCategoryId: (id: number | null) => set({ lastSelectedCategoryId: id }),
    }),
    {
      name: 'lume.storage.verse-settings',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
