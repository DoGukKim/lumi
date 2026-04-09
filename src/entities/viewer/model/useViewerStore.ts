import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { type Viewer } from './types';

interface ViewerState {
  viewer: Viewer | null;
  isHydrated: boolean;
  loginAnonymous: (viewer: Viewer) => void;
  setHydrated: () => void;
}

const secureStorage = {
  getItem: async (name: string): Promise<string | null> => {
    return await SecureStore.getItemAsync(name);
  },
  setItem: async (name: string, value: string): Promise<void> => {
    await SecureStore.setItemAsync(name, value);
  },
  removeItem: async (name: string): Promise<void> => {
    await SecureStore.deleteItemAsync(name);
  },
};

export const useViewerStore = create<ViewerState>()(
  persist(
    (set) => ({
      viewer: null,
      isHydrated: false,
      loginAnonymous: (viewer) => set({ viewer }),
      setHydrated: () => set({ isHydrated: true }),
    }),
    {
      name: 'lumi.storage.auth',
      storage: createJSONStorage(() => secureStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
      partialize: (state) => ({
        viewer: state.viewer,
      }),
    },
  ),
);

export function useIsAuthenticated(): boolean {
  return useViewerStore((s) => s.viewer !== null);
}
