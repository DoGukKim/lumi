import { useHeaderHeight } from '@react-navigation/elements';
import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import React from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { type ThemeMode, useThemeStore } from '@/features/theme';
import { semantics } from '@/shared/config';
import { useHaptic, useSemanticColor } from '@/shared/hooks';
import { AppText, FloatingActionButton } from '@/shared/ui';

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
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const haptic = useHaptic();
  const isAndroid = Platform.OS === 'android';

  const { userTheme, setTheme } = useThemeStore();

  const options = isAndroid ? ANDROID_OPTIONS : ALL_OPTIONS;

  const paddingTop = headerHeight > 0 ? headerHeight + 10 : insets.top + 70;

  const handleSelect = (mode: ThemeMode) => {
    haptic('light');
    setTheme(mode);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg.base }]}>
      {isAndroid && (
        <FloatingActionButton
          icon={(color) => <ChevronLeft size={24} color={color} />}
          onPress={() => router.back()}
          size={46}
          positionStyle={{ position: 'absolute', top: insets.top + 20, left: 20, zIndex: 10 }}
        />
      )}

      <ScrollView
        contentContainerStyle={[
          styles.contentContainer,
          { paddingTop, paddingBottom: insets.bottom + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <AppText typography="h1">화면 테마</AppText>
          <AppText typography="body2" colorToken="secondary" style={styles.subtitle}>
            기기에서 루미가 보이는 방식을 선택해요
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
    marginTop: semantics.spacing.xs,
  },
  optionList: {
    gap: 14,
  },
});
