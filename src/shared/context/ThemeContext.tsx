import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme as useNativeColorScheme } from 'react-native';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextType {
  theme: 'light' | 'dark';
  userTheme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const THEME_STORAGE_KEY = 'user_theme_preference';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemColorScheme = useNativeColorScheme();
  const [userTheme, setUserTheme] = useState<ThemeMode>('system');

  // Load preference on mount
  useEffect(() => {
    (async () => {
      try {
        const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (savedTheme && ['light', 'dark', 'system'].includes(savedTheme)) {
          setUserTheme(savedTheme as ThemeMode);
        }
      } catch (error) {
        console.error('Failed to load theme preference:', error);
      }
    })();
  }, []);

  const setTheme = async (newTheme: ThemeMode) => {
    setUserTheme(newTheme);
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, newTheme);
    } catch (error) {
      console.error('Failed to save theme preference:', error);
    }
  };

  const toggleTheme = () => {
    // If system, switch to the opposite of system or default to dark if light
    if (userTheme === 'system') {
      const current = systemColorScheme === 'dark' ? 'dark' : 'light';
      setTheme(current === 'light' ? 'dark' : 'light');
    } else {
      setTheme(userTheme === 'light' ? 'dark' : 'light');
    }
  };

  // Resolve actual theme
  const theme =
    userTheme === 'system' ? (systemColorScheme === 'dark' ? 'dark' : 'light') : userTheme;

  return (
    <ThemeContext.Provider value={{ theme, userTheme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeContext() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeContext must be used within a ThemeProvider');
  }
  return context;
}
