import { create } from 'zustand';

interface VerseDisplayState {
  displayedIndex: number;
  setDisplayedIndex: (index: number) => void;
}

export const useVerseDisplayStore = create<VerseDisplayState>()((set) => ({
  displayedIndex: 0,
  setDisplayedIndex: (index: number) => set({ displayedIndex: index }),
}));
