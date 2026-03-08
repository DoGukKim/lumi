import { create } from 'zustand';

import { Verse } from './types';

interface VerseDisplayState {
  displayedIndex: number;
  setDisplayedIndex: (index: number) => void;
  notificationVerse: Verse | null;
  setNotificationVerse: (verse: Verse) => void;
  clearNotificationVerse: () => void;
}

export const useVerseDisplayStore = create<VerseDisplayState>()((set) => ({
  displayedIndex: 0,
  setDisplayedIndex: (index: number) => set({ displayedIndex: index }),
  notificationVerse: null,
  setNotificationVerse: (verse: Verse) => set({ notificationVerse: verse }),
  clearNotificationVerse: () => set({ notificationVerse: null }),
}));
