import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { AuthState } from './types';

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

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isAnonymous: false,
      isHydrated: false,
      isNewSession: false,
      login: (user) => set({ user, isAuthenticated: true, isAnonymous: false }),
      loginAnonymous: (user) => set({ user, isAuthenticated: true, isAnonymous: true }),
      logout: () =>
        set({ user: null, isAuthenticated: false, isAnonymous: false, isNewSession: false }),
      setHydrated: () => set({ isHydrated: true }),
      setIsNewSession: (isNewSession) => set({ isNewSession }),
    }),
    {
      name: 'lumi.storage.auth',
      storage: createJSONStorage(() => secureStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        isAnonymous: state.isAnonymous,
      }),
    },
  ),
);
