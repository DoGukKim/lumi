import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';

import { AffirmationCard } from '@/components/affirmations/AffirmationCard';
import { ThemeSelectorModal } from '@/components/affirmations/ThemeSelectorModal';
import { COLORS } from '@/constants/colors';
import { useAffirmationGestures } from '@/src/hooks/useAffirmationGestures';
import { useThemes } from '@/src/hooks/useThemes';
import { ThemeVerseContent, useThemeVerseContents } from '@/src/hooks/useThemeVerseContents';

// Fallback verse if data not loaded
const FALLBACK_VERSE: ThemeVerseContent = {
  id: 0,
  content: '두려워 말라 내가 너와 함께 함이니라',
  book_name: '이사야',
  chapter: 41,
  verse: 10,
  theme_id: 1,
};

export default function AffirmationScreen() {
  const router = useRouter();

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
        <StatusBar style="dark" />
        <View style={[styles.container, styles.centered]}>
          <ActivityIndicator size="large" color={COLORS.content} />
          <Text style={styles.loadingText}>말씀을 불러오는 중...</Text>
        </View>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={styles.flex1}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="dark" />

      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.iconButton}>
            <Ionicons name="close" size={28} color={COLORS.content} />
          </Pressable>

          {/* Theme Selector Button */}
          <Pressable onPress={() => setThemeModalVisible(true)} style={styles.themeButton}>
            <Text style={styles.themeButtonText}>{selectedThemeName}</Text>
            <Ionicons name="chevron-down" size={18} color={COLORS.content} />
          </Pressable>
        </View>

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

        {/* Footer Hint */}
        <View style={styles.footer}>
          <View style={styles.hintContainer}>
            <Ionicons name="chevron-up" size={24} color={COLORS.content} />
            <Text style={styles.hintText}>위로 스와이프하여 다음 말씀</Text>
          </View>
        </View>
      </View>

      {/* Theme Selection Modal */}
      <ThemeSelectorModal
        isVisible={isThemeModalVisible}
        onClose={() => setThemeModalVisible(false)}
        onSelectTheme={handleThemeSelect}
        selectedThemeId={selectedThemeId}
        themes={themes}
      />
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
    backgroundColor: COLORS.background,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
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
    backgroundColor: COLORS.accent,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    gap: 4,
  },
  themeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.content,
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
  footer: {
    paddingBottom: 50,
    alignItems: 'center',
  },
  hintContainer: {
    alignItems: 'center',
    gap: 5,
    opacity: 0.6,
  },
  hintText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.content,
  },
  iconButton: {
    padding: 10,
  },
});
