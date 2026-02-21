import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { Logger } from '@/shared';

export type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeState {
  userTheme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  _hasHydrated: boolean;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      userTheme: 'system',
      setTheme: (theme: ThemeMode) => set({ userTheme: theme }),
      _hasHydrated: false,
    }),
    {
      name: 'lume.storage.theme-preference',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ userTheme: state.userTheme }),
      onRehydrateStorage: () => (_, error) => {
        if (error) Logger.error('Failed to rehydrate theme preference:', error);
        useThemeStore.setState({ _hasHydrated: true });
      },
    },
  ),
);
