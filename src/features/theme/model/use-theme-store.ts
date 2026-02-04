import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

// Define ThemeMode here since it's used by the store state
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
      onRehydrateStorage: (state) => {
        return () => state?.setHasHydrated(true);
      },
    },
  ),
);
