import { Ionicons } from '@expo/vector-icons';
import { ActionSheetIOS, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { haptic, semantics, useColorScheme } from '@/shared';
import { FloatingActionButton } from '@/shared/ui';

import { useThemeStore } from '../model/use-theme-store';

export function ThemeToggle() {
  const { setTheme } = useThemeStore();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const handleToggleTheme = () => {
    haptic('light');

    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Light', 'Dark', 'System'],
          userInterfaceStyle: isDark ? 'dark' : 'light',
        },
        (buttonIndex) => {
          switch (buttonIndex) {
            case 0:
              setTheme('light');
              break;
            case 1:
              setTheme('dark');
              break;
            case 2:
              setTheme('system');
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
        top: insets.top + semantics.safeArea.header.floatingOffset,
        zIndex: semantics.zIndex.elevated,
      }}
      onPress={handleToggleTheme}
      icon={(color) => (
        <Ionicons name={isDark ? 'moon' : 'sunny'} size={isDark ? 28 : 30} color={color} />
      )}
    />
  );
}
