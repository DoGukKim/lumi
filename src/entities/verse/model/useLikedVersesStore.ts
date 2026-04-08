import { create } from 'zustand';

import { getAllLikedVerses } from '../api/likedVersesRepository';
import type { Verse } from './types';

interface LikedVersesState {
  likedVerses: Verse[];
  loadFromDb: () => void;
}

export const useLikedVersesStore = create<LikedVersesState>()((set) => ({
  likedVerses: [],

  loadFromDb: () => {
    const likedVerses = getAllLikedVerses();
    set({ likedVerses });
  },
}));

export function useIsVerseLiked(id: number) {
  return useLikedVersesStore((state) => state.likedVerses.some((v) => v.id === id));
}

export function useLikedVerses() {
  return useLikedVersesStore((state) => state.likedVerses);
}
