import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { CategoryVerse } from './types';

interface LikedVersesState {
  likedVerses: CategoryVerse[];
  toggleLike: (verse: CategoryVerse) => void;
  clearLikedVerses: () => void;
}

export const useLikedVersesStore = create<LikedVersesState>()(
  persist(
    (set, get) => ({
      likedVerses: [],
      toggleLike: (verse: CategoryVerse) => {
        const { likedVerses } = get();
        const existingIndex = likedVerses.findIndex((v) => v.id === verse.id);
        if (existingIndex !== -1) {
          set({ likedVerses: likedVerses.filter((v) => v.id !== verse.id) });
        } else {
          set({ likedVerses: [verse, ...likedVerses] });
        }
      },
      clearLikedVerses: () => {
        set({ likedVerses: [] });
      },
    }),
    {
      name: 'lume.storage.liked-category-verses',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

/** 특정 구절이 좋아요되었는지 확인하는 selector */
export function useIsVerseLiked(id: number) {
  return useLikedVersesStore((state) => state.likedVerses.some((v) => v.id === id));
}

/** 좋아요한 구절 목록 가져오기 */
export function useLikedVerses() {
  return useLikedVersesStore((state) => state.likedVerses);
}
