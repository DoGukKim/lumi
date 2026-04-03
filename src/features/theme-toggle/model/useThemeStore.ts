import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appearance } from 'react-native';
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
      setTheme: (theme: ThemeMode) => {
        Appearance.setColorScheme(theme === 'system' ? 'unspecified' : theme);
        set({ userTheme: theme });
      },
      _hasHydrated: false,
    }),
    {
      name: 'lumi.storage.theme-mode',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ userTheme: state.userTheme }),
      onRehydrateStorage: () => (state, error) => {
        if (error) Logger.error('Failed to rehydrate theme mode:', error);
        if (state) {
          Appearance.setColorScheme(state.userTheme === 'system' ? 'unspecified' : state.userTheme);
        }
        useThemeStore.setState({ _hasHydrated: true });
      },
    },
  ),
);
