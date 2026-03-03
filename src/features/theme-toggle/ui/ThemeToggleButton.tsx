import { Ionicons } from '@expo/vector-icons';
import { ActionSheetIOS, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FloatingActionButton, semantics, useColorScheme } from '@/shared';

import { useThemeStore } from '../model/use-theme-store';

export function ThemeToggleButton() {
  const { setTheme } = useThemeStore();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const handleToggleTheme = () => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['System', 'Light', 'Dark'],
          userInterfaceStyle: isDark ? 'dark' : 'light',
        },
        (buttonIndex) => {
          switch (buttonIndex) {
            case 0:
              setTheme('system');
              break;
            case 1:
              setTheme('light');
              break;
            case 2:
              setTheme('dark');
              break;
          }
        },
      );
    } else {
      setTheme(isDark ? 'light' : 'dark');
    }
  };

  return (
    <FloatingActionButton
      positionStyle={{
        position: 'absolute',
        right: 20,
        top: insets.top + semantics.safeArea.header.floating,
        zIndex: semantics.zIndex.elevated,
      }}
      onPress={handleToggleTheme}
      icon={(color) => (
        <Ionicons name={isDark ? 'moon' : 'sunny'} size={isDark ? 24 : 26} color={color} />
      )}
    />
  );
}
