import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';

import { useThemes } from '@/entities/theme';
import { AffirmationCard, ThemeVerseContent, useThemeVerseContents } from '@/entities/verse';
import { useAffirmationGestures } from '@/features/affirmation-swipe';
import { COLORS } from '@/shared/config';
import { useThemeColor } from '@/shared/hooks';
import { ThemeToggle } from '@/shared/ui/theme-toggle/ThemeToggle';
import { ThemeSelectorModal } from '@/widgets/theme-selector';

import { AffirmationFooter } from './AffirmationFooter';
import { AffirmationHeader } from './AffirmationHeader';

// Fallback verse if data not loaded
const FALLBACK_VERSE: ThemeVerseContent = {
  id: 0,
  content: '두려워 말라 내가 너와 함께 함이니라',
  book_name: '이사야',
  chapter: 41,
  verse: 10,
  theme_id: 1,
};

export function AffirmationScreen() {
  const router = useRouter();

  // Dynamic Theme Colors
  const backgroundColor = useThemeColor(
    { light: COLORS.background, dark: '#000000' },
    'background',
  );
  const textColor = useThemeColor({ light: COLORS.content, dark: '#ECEDEE' }, 'text');
  const iconColor = useThemeColor({ light: COLORS.content, dark: '#9BA1A6' }, 'icon');
  const accentColor = useThemeColor({ light: COLORS.accent, dark: '#333' }, 'tint'); // Placeholder for accent

  // Theme selection state
  const [selectedThemeId, setSelectedThemeId] = useState<number | null>(null);
  const [isThemeModalVisible, setThemeModalVisible] = useState(false);

  // Fetch themes and verses
  const { data: themes } = useThemes();
  const {
    verses: verseContents,
    isLoading,
    fetchMoreIfNeeded,
  } = useThemeVerseContents(selectedThemeId);

  // Current selected theme name
  const selectedThemeName = useMemo(() => {
    if (!selectedThemeId) return '전체';
    return themes?.find((t) => t.id === selectedThemeId)?.name ?? '전체';
  }, [selectedThemeId, themes]);

  // Memoized verses list
  const verses = useMemo(() => {
    if (verseContents && verseContents.length > 0) {
      return verseContents;
    }
    return [FALLBACK_VERSE];
  }, [verseContents]);

  // Use custom gesture hook
  const { gesture, animatedStyle, displayedIndex, setDisplayedIndex } =
    useAffirmationGestures(verses);

  // Fetch more verses when approaching the end
  useEffect(() => {
    fetchMoreIfNeeded(displayedIndex);
  }, [displayedIndex, fetchMoreIfNeeded]);

  // Handle theme selection
  const handleThemeSelect = (themeId: number | null) => {
    setSelectedThemeId(themeId);
    setDisplayedIndex(0); // Reset to first verse
    setThemeModalVisible(false);
  };

  // Current verse
  const currentVerse = verses[displayedIndex];

  // Format reference: "이사야 41:10"
  const formattedReference = `${currentVerse.book_name} ${currentVerse.chapter}:${currentVerse.verse}`;

  // Loading state
  if (isLoading) {
    return (
      <GestureHandlerRootView style={styles.flex1}>
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar style="auto" />
        <View style={[styles.container, styles.centered, { backgroundColor }]}>
          <ActivityIndicator size="large" color={textColor} />
          <Text style={[styles.loadingText, { color: textColor }]}>말씀을 불러오는 중...</Text>
        </View>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={styles.flex1}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="auto" />

      <View style={[styles.container, { backgroundColor }]}>
        <AffirmationHeader
          onBack={() => router.back()}
          onThemeSelect={() => setThemeModalVisible(true)}
          selectedThemeName={selectedThemeName}
          colors={{
            icon: iconColor,
            text: textColor,
            accent: accentColor,
          }}
        />

        {/* Swipe Area */}
        <GestureDetector gesture={gesture}>
          <View style={styles.contentContainer}>
            <AffirmationCard
              verse={currentVerse}
              formattedReference={formattedReference}
              animatedStyle={animatedStyle}
            />
          </View>
        </GestureDetector>

        <AffirmationFooter textColor={textColor} iconColor={iconColor} />
      </View>

      <ThemeSelectorModal
        isVisible={isThemeModalVisible}
        onClose={() => setThemeModalVisible(false)}
        onSelectTheme={handleThemeSelect}
        selectedThemeId={selectedThemeId}
        themes={themes}
      />
      <ThemeToggle />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
    // backgroundColor: COLORS.background, // Handled dynamically
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  loadingText: {
    fontSize: 16,
    color: COLORS.content,
    opacity: 0.7,
  },
});
