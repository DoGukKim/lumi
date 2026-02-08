import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { Logger } from '@/shared/utils';

export type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeState {
  userTheme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      userTheme: 'system',
      setTheme: (theme: ThemeMode) => set({ userTheme: theme }),
      _hasHydrated: false,
      setHasHydrated: (state: boolean) => set({ _hasHydrated: state }),
    }),
    {
      name: 'lume.storage.theme-preference',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          Logger.error('Failed to rehydrate theme preference:', error);
        }

        state?.setHasHydrated(true);
      },
    },
  ),
);
