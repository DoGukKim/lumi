import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface AffirmationHeaderProps {
  onBack: () => void;
  onThemeSelect: () => void;
  selectedThemeName: string;
  colors: {
    icon: string;
    text: string;
    accent: string;
  };
}

export function AffirmationHeader({
  onBack,
  onThemeSelect,
  selectedThemeName,
  colors,
}: AffirmationHeaderProps) {
  return (
    <View style={styles.header}>
      <Pressable onPress={onBack} style={styles.iconButton}>
        <Ionicons name="close" size={28} color={colors.icon} />
      </Pressable>

      <Pressable
        onPress={onThemeSelect}
        style={[styles.themeButton, { backgroundColor: colors.accent }]}
      >
        <Text style={[styles.themeButtonText, { color: colors.text }]}>{selectedThemeName}</Text>
        <Ionicons name="chevron-down" size={18} color={colors.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  themeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    gap: 4,
  },
  themeButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  iconButton: {
    padding: 10,
  },
});
