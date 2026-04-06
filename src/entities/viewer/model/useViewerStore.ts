import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { type Viewer } from './types';

interface ViewerState {
  viewer: Viewer | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  loginAnonymous: (viewer: Viewer) => void;
  logout: () => void;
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
      isAuthenticated: false,
      isHydrated: false,
      loginAnonymous: (viewer) => set({ viewer, isAuthenticated: true }),
      logout: () => set({ viewer: null, isAuthenticated: false }),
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
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
