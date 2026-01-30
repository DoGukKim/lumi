import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { CategoryVerseContent } from './types';

interface LikedVersesState {
  /** 좋아요한 구절 전체 데이터 */
  likedVerses: CategoryVerseContent[];
  /** 구절 좋아요 토글 */
  toggleLike: (verse: CategoryVerseContent) => void;
}

export const useLikedVersesStore = create<LikedVersesState>()(
  persist(
    (set, get) => ({
      likedVerses: [],
      toggleLike: (verse: CategoryVerseContent) => {
        const { likedVerses } = get();
        const existingIndex = likedVerses.findIndex((v) => v.id === verse.id);
        if (existingIndex !== -1) {
          // 이미 좋아요한 구절이면 제거
          set({ likedVerses: likedVerses.filter((v) => v.id !== verse.id) });
        } else {
          // 새로운 구절 추가
          set({ likedVerses: [...likedVerses, verse] });
        }
      },
    }),
    {
      name: 'liked-verses-v2',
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
