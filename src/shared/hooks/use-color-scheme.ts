import { useThemeContext } from '@/shared/context/ThemeContext';

export function useColorScheme() {
  const { theme } = useThemeContext();
  return theme;
}
