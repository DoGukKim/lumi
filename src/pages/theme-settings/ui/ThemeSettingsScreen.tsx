import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { type ThemeMode, useThemeStore } from '@/features/toggle-theme';
import { semantics, useAppColorScheme, useSemanticColor } from '@/shared/config';
import { generateHapticFeedback, IS_ANDROID } from '@/shared/lib/device';
import { useScreenLayout } from '@/shared/lib/useScreenLayout';
import { AndroidHeaderButton, AndroidModalHeader } from '@/shared/ui/android-modal-header';
import { AppText } from '@/shared/ui/app-text';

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
  const { paddingTop, paddingBottom } = useScreenLayout();

  const { userTheme, setTheme } = useThemeStore();
  const colorScheme = useAppColorScheme();
  const displayTheme = IS_ANDROID && userTheme === 'system' ? colorScheme : userTheme;

  const options = IS_ANDROID ? ANDROID_OPTIONS : ALL_OPTIONS;

  const handleSelect = (mode: ThemeMode) => {
    generateHapticFeedback({ type: 'tap' });
    setTheme(mode);
  };

  return (
    <View
      style={[
        styles.screen,
        { backgroundColor: colors.bg.base, paddingTop: IS_ANDROID ? 0 : paddingTop, paddingBottom },
      ]}
    >
      <AndroidModalHeader
        left={
          <AndroidHeaderButton
            icon={<ArrowLeft size={24} color={colors.text.primary} />}
            onPress={() => router.back()}
            accessibilityLabel="닫기"
          />
        }
      />

      <View style={styles.header}>
        <AppText typography="title1">화면 테마</AppText>
        <AppText typography="label" colorToken="muted" style={styles.subtitle}>
          루미가 보이는 방식을 선택해요
        </AppText>
      </View>

      <View style={styles.optionList}>
        {options.map((option) => (
          <ThemeOptionCard
            key={option.mode}
            label={option.label}
            isSelected={displayTheme === option.mode}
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
    paddingHorizontal: semantics.layout.screenPaddingHorizontal,
  },
});
