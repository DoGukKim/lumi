import { ActionSheetIOS, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSemanticColor } from '@/shared/hooks';
import { useThemeStore } from '@/shared/model/use-theme-store';

const Z_INDEX_FLOATING = 100;

export function ThemeToggle() {
  const { setTheme, userTheme } = useThemeStore();
  const insets = useSafeAreaInsets();
  const isDark = userTheme === 'dark';
  const colors = useSemanticColor();

  const handleToggleTheme = () => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Cancel', 'Light', 'Dark', 'System'],
          cancelButtonIndex: 0,
          userInterfaceStyle: userTheme === 'dark' ? 'dark' : 'light',
        },
        (buttonIndex) => {
          if (buttonIndex === 1) {
            setTheme('light');
          } else if (buttonIndex === 2) {
            setTheme('dark');
          } else if (buttonIndex === 3) {
            setTheme('system');
          }
        },
      );
    } else {
      // For Android and other platforms, simply toggle between light and dark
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
            // Add border for contrast in light mode if background matches
            borderWidth: isDark ? 0 : 1,
            borderColor: colors.secondary.disabled,
          },
        ]}
      >
        <Text style={[styles.text, { color: colors.text.primary }]}>{isDark ? '🌙' : '☀️'}</Text>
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
    padding: 10,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  text: {
    fontSize: 20,
  },
});
