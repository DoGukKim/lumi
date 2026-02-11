import { Ionicons } from '@expo/vector-icons';
import { ActionSheetIOS, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColorScheme, useHaptic, useSemanticColor } from '@/shared/hooks';

import { useThemeStore } from '../model/use-theme-store';

const Z_INDEX_FLOATING = 100;

export function ThemeToggle() {
  const { setTheme } = useThemeStore();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = useSemanticColor();
  const haptic = useHaptic();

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
    <View style={[styles.container, { top: insets.top + 10 }]}>
      <Pressable
        onPress={handleToggleTheme}
        style={({ pressed }) => [
          styles.button,
          {
            backgroundColor: colors.bg.surface,
            opacity: pressed ? 0.8 : 1,
          },
        ]}
      >
        {isDark ? (
          <Ionicons name="moon" size={28} color={colors.text.primary} />
        ) : (
          <Ionicons name="sunny" size={30} color={colors.text.primary} />
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 20,
    zIndex: Z_INDEX_FLOATING,
  },
  button: {
    width: 56,
    height: 56,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 1px 1px rgba(0, 0, 0, 0.1)',
  },
});
