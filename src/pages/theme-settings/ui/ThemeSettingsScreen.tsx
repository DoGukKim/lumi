import React from 'react';
import { StyleSheet, View } from 'react-native';

import { type ThemeMode, useThemeStore } from '@/features/theme';
import {
  AndroidBackButton,
  AppText,
  haptic,
  IS_ANDROID,
  semantics,
  useScreenLayout,
  useSemanticColor,
} from '@/shared';

import { ThemeOptionCard } from './ThemeOptionCard';

interface ThemeOption {
  mode: ThemeMode;
  label: string;
}

const ALL_OPTIONS: ThemeOption[] = [
  { mode: 'system', label: '시스템' },
  { mode: 'light', label: '라이트' },
  { mode: 'dark', label: '다크' },
];

const ANDROID_OPTIONS: ThemeOption[] = [
  { mode: 'light', label: '라이트' },
  { mode: 'dark', label: '다크' },
];

export function ThemeSettingsScreen() {
  const colors = useSemanticColor();
  const { paddingTop, paddingBottom } = useScreenLayout({
    headerOffset: IS_ANDROID ? semantics.safeArea.header.expanded : 0,
  });

  const { userTheme, setTheme } = useThemeStore();

  const options = IS_ANDROID ? ANDROID_OPTIONS : ALL_OPTIONS;

  const handleSelect = (mode: ThemeMode) => {
    haptic('light');
    setTheme(mode);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg.base, paddingTop, paddingBottom }]}>
      <AndroidBackButton />

      <View style={styles.header}>
        <AppText typography="h1">화면 테마</AppText>
        <AppText typography="label" colorToken="muted" style={styles.subtitle}>
          루미가 보이는 방식을 선택해요
        </AppText>
      </View>

      <View style={styles.optionList}>
        {options.map((option) => (
          <ThemeOptionCard
            key={option.mode}
            label={option.label}
            isSelected={userTheme === option.mode}
            onPress={() => handleSelect(option.mode)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: semantics.spacing['xl'],
  },
  subtitle: {
    marginTop: semantics.spacing['2xs'],
  },
  optionList: {
    gap: semantics.spacing.sm,
  },
});
