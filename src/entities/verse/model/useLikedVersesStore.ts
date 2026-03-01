import { create } from 'zustand';

import {
  deleteAllLikedVerses,
  deleteLikedVerse,
  getAllLikedVerses,
  insertLikedVerse,
} from './likedVersesRepository';
import type { CategoryVerse } from './types';

interface LikedVersesState {
  likedVerses: CategoryVerse[];
  hydrate: () => void;
  toggleLike: (verse: CategoryVerse) => void;
  clearLikedVerses: () => void;
}

export const useLikedVersesStore = create<LikedVersesState>()((set, get) => ({
  likedVerses: [],

  hydrate: () => {
    const verses = getAllLikedVerses();
    set({ likedVerses: verses });
  },

  toggleLike: (verse: CategoryVerse) => {
    const isLiked = get().likedVerses.some((v) => v.id === verse.id);
    if (isLiked) {
      deleteLikedVerse(verse.id);
      set((state) => ({
        likedVerses: state.likedVerses.filter((v) => v.id !== verse.id),
      }));
    } else {
      insertLikedVerse(verse);
      set((state) => ({
        likedVerses: [...state.likedVerses, verse],
      }));
    }
  },

  clearLikedVerses: () => {
    deleteAllLikedVerses();
    set({ likedVerses: [] });
  },
}));

/** 특정 구절이 좋아요되었는지 확인하는 selector */
export function useIsVerseLiked(id: number) {
  return useLikedVersesStore((state) => state.likedVerses.some((v) => v.id === id));
}

/** 좋아요한 구절 목록 가져오기 */
export function useLikedVerses() {
  return useLikedVersesStore((state) => state.likedVerses);
}
