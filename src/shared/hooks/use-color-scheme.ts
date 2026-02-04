import { useColorScheme as useNativeColorScheme } from 'react-native';

import { useThemeStore } from '../model/use-theme-store';

export function useColorScheme() {
  const { userTheme } = useThemeStore();
  const systemColorScheme = useNativeColorScheme();

  if (userTheme === 'system') {
    return systemColorScheme ?? 'light';
  }
  return userTheme;
}
