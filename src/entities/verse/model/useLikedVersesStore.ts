import { create } from 'zustand';

import { safeDbWrite } from '@/shared';

import {
  deleteAllLikedVerses,
  deleteLikedVerse,
  getAllLikedVerses,
  insertLikedVerse,
} from '../api/likedVersesRepository';
import type { Verse } from './types';

interface LikedVersesState {
  likedVerses: Verse[];
  hydrate: () => void;
  toggleLike: (verse: Verse) => void;
  clearLikedVerses: () => void;
}

export const useLikedVersesStore = create<LikedVersesState>()((set, get) => ({
  likedVerses: [],

  hydrate: () => {
    const verses = getAllLikedVerses();
    set({ likedVerses: verses });
  },

  toggleLike: (verse: Verse) => {
    const isLiked = get().likedVerses.some((v) => v.id === verse.id);

    if (isLiked) {
      const write = safeDbWrite(() => deleteLikedVerse(verse.id));
      if (!write.success) return;

      set((state) => ({
        likedVerses: state.likedVerses.filter((v) => v.id !== verse.id),
      }));
    } else {
      const write = safeDbWrite(() => insertLikedVerse(verse));
      if (!write.success) return;

      set((state) => ({
        likedVerses: [...state.likedVerses, verse],
      }));
    }
  },

  clearLikedVerses: () => {
    const write = safeDbWrite(() => deleteAllLikedVerses());
    if (!write.success) return;

    set({ likedVerses: [] });
  },
}));

export function useIsVerseLiked(id: number) {
  return useLikedVersesStore((state) => state.likedVerses.some((v) => v.id === id));
}

export function useLikedVerses() {
  return useLikedVersesStore((state) => state.likedVerses);
}
