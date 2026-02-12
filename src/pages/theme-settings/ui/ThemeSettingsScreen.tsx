import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { type ThemeMode, useThemeStore } from '@/features/theme';
import { semantics } from '@/shared/config';
import { IS_ANDROID, IS_IOS, useHaptic, useScreenPadding, useSemanticColor } from '@/shared/hooks';
import { AndroidBackButton, AppText } from '@/shared/ui';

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
  const { paddingTop, insets } = useScreenPadding({ headerOffset: 10, topFallback: 70 });
  const haptic = useHaptic();

  const { userTheme, setTheme } = useThemeStore();

  const options = IS_ANDROID ? ANDROID_OPTIONS : ALL_OPTIONS;

  const handleSelect = (mode: ThemeMode) => {
    haptic('light');
    setTheme(mode);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg.base }]}>
      <AndroidBackButton />

      <ScrollView
        contentContainerStyle={[
          styles.contentContainer,
          { paddingTop, paddingBottom: insets.bottom + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <AppText typography={IS_IOS ? 'h1' : 'h2'}>화면 테마</AppText>
          <AppText typography="label" colorToken="muted" style={[styles.subtitle]}>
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
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: semantics.spacing.xl,
  },
  subtitle: {
    textAlign: 'center',
  },
  optionList: {
    gap: 14,
  },
});
