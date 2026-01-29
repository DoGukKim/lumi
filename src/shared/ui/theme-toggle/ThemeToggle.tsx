import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useThemeContext } from '@/app-layer/providers/ThemeProvider';
import { useSemanticColor } from '@/shared/hooks';

const Z_INDEX_FLOATING = 100;

export function ThemeToggle() {
  const { theme, toggleTheme } = useThemeContext();
  const insets = useSafeAreaInsets();
  const isDark = theme === 'dark';
  const colors = useSemanticColor();

  return (
    <View style={[styles.container, { top: insets.top + 10 }]}>
      <Pressable
        style={({ pressed }) => [
          styles.button,
          {
            backgroundColor: colors.bg.surface,
            opacity: pressed ? 0.8 : 1,
            // Add border for contrast in light mode if background matches
            borderWidth: isDark ? 0 : 1,
            borderColor: colors.border.default,
          },
        ]}
        onPress={toggleTheme}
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
