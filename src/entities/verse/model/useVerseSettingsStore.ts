import { create } from 'zustand';

interface VerseSettingsState {
  lastViewedIndex: number;
  lastSelectedCategoryId: number | null;
  setLastViewedIndex: (index: number) => void;
  setLastSelectedCategoryId: (id: number | null) => void;
}

export const useVerseSettingsStore = create<VerseSettingsState>()((set) => ({
  lastViewedIndex: 0,
  lastSelectedCategoryId: null,
  setLastViewedIndex: (index: number) => set({ lastViewedIndex: index }),
  setLastSelectedCategoryId: (id: number | null) => set({ lastSelectedCategoryId: id }),
}));
