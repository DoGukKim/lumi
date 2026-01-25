import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { COLORS } from '@/shared/config';
import { useThemeContext } from '@/shared/context/ThemeContext';

const Z_INDEX_FLOATING = 100;

export function ThemeToggle() {
  const { theme, toggleTheme } = useThemeContext();
  const insets = useSafeAreaInsets();
  const isDark = theme === 'dark';

  return (
    <View style={[styles.container, { top: insets.top + 10 }]}>
      <Pressable
        style={({ pressed }) => [
          styles.button,
          {
            backgroundColor: isDark ? COLORS.content : COLORS.background,
            opacity: pressed ? 0.8 : 1,
            // Add border for contrast in light mode if background matches
            borderWidth: isDark ? 0 : 1,
            borderColor: COLORS.contentFaint,
          },
        ]}
        onPress={toggleTheme}
      >
        <Text style={[styles.text, { color: isDark ? COLORS.background : COLORS.content }]}>
          {isDark ? '🌙' : '☀️'}
        </Text>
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
