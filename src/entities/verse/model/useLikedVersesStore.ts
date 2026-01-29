import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface LikedVersesState {
  likedIds: number[];
  toggleLike: (id: number) => void;
}

export const useLikedVersesStore = create<LikedVersesState>()(
  persist(
    (set, get) => ({
      likedIds: [],
      toggleLike: (id: number) => {
        const { likedIds } = get();
        if (likedIds.includes(id)) {
          set({ likedIds: likedIds.filter((likedId) => likedId !== id) });
        } else {
          set({ likedIds: [...likedIds, id] });
        }
      },
    }),
    {
      name: 'liked-verses',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

// Selector for checking if a verse is liked
export function useIsVerseLiked(id: number) {
  return useLikedVersesStore((state) => state.likedIds.includes(id));
}
