import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { useColorScheme as useNativeColorScheme } from 'react-native';

import { ThemeContext, type ThemeMode } from '@/shared/context/ThemeContext';

const THEME_STORAGE_KEY = 'user_theme_preference';

function useThemeLogic() {
  const systemColorScheme = useNativeColorScheme();
  const [userTheme, setUserTheme] = useState<ThemeMode>('system');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (savedTheme && ['light', 'dark', 'system'].includes(savedTheme)) {
          setUserTheme(savedTheme as ThemeMode);
        }
      } catch (error) {
        console.error('Failed to load theme preference:', error);
      } finally {
        setIsReady(true);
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

  return {
    theme,
    userTheme,
    setTheme,
    toggleTheme,
    isReady,
  };
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { theme, userTheme, setTheme, toggleTheme, isReady } = useThemeLogic();

  if (!isReady) {
    return null; // Or keep Splash Screen visible via return null (handled by parent/layout)
  }

  return (
    <ThemeContext value={{ theme, userTheme, setTheme, toggleTheme }}>{children}</ThemeContext>
  );
}
