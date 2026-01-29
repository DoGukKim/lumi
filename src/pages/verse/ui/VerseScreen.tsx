import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';

import { useCategories } from '@/entities/category';
import {
  CategoryVerseContent,
  useCategoryVerseContents,
  useVerseSettingsStore,
  VerseCard,
} from '@/entities/verse';
import { useVerseGestures } from '@/features/verse-swipe';
import { useSemanticColor } from '@/shared/hooks';

// Fallback verse if data not loaded
const FALLBACK_VERSE: CategoryVerseContent = {
  id: 0,
  content: '두려워 말라 내가 너와 함께 함이니라',
  book_name: '이사야',
  chapter: 41,
  verse: 10,
  category_id: 1,
};

export function VerseScreen() {
  // Safe Area Insets
  const insets = useSafeAreaInsets();

  // Dynamic Theme Colors (Semantic Tokens)
  const colors = useSemanticColor();
  const backgroundColor = colors.bg.base;
  const textColor = colors.text.primary;

  // Category selection state (restore from store)
  const { lastSelectedCategoryId, lastViewedIndex, setLastViewedIndex } = useVerseSettingsStore(
    useShallow((state) => ({
      lastSelectedCategoryId: state.lastSelectedCategoryId,
      lastViewedIndex: state.lastViewedIndex,
      setLastViewedIndex: state.setLastViewedIndex,
    })),
  );

  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    lastSelectedCategoryId,
  );

  // Fetch categories and verses
  const { data: categories } = useCategories();
  const {
    verses: verseContents,
    isLoading,
    fetchMoreIfNeeded,
  } = useCategoryVerseContents(selectedCategoryId);

  // Memoized verses list
  const verses = useMemo(() => {
    if (verseContents && verseContents.length > 0) {
      return verseContents;
    }
    return [FALLBACK_VERSE];
  }, [verseContents]);

  // Use custom gesture hook with initial index from store
  const { gesture, animatedStyle, displayedIndex } = useVerseGestures(verses, lastViewedIndex);

  // Fetch more verses when approaching the end
  useEffect(() => {
    fetchMoreIfNeeded(displayedIndex);
  }, [displayedIndex, fetchMoreIfNeeded]);

  // Persist displayed index to store
  useEffect(() => {
    setLastViewedIndex(displayedIndex);
  }, [displayedIndex, setLastViewedIndex]);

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
        <View
          style={[
            styles.container,
            styles.centered,
            { backgroundColor, paddingTop: insets.top, paddingBottom: insets.bottom },
          ]}
        >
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

      <View
        style={[
          styles.container,
          { backgroundColor, paddingTop: insets.top, paddingBottom: insets.bottom },
        ]}
      >
        {/* Swipe Area */}
        <GestureDetector gesture={gesture}>
          <View style={styles.contentContainer}>
            <VerseCard
              verse={currentVerse}
              formattedReference={formattedReference}
              animatedStyle={animatedStyle}
            />
          </View>
        </GestureDetector>
      </View>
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
    opacity: 0.7,
  },
});
