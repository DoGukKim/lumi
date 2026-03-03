import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useChatStore } from '@/features/ai-chat';
import { ThemeToggleButton } from '@/features/theme-toggle';
import { FloatingActionButton, semantics, useAppNavigation } from '@/shared';

import { useVerseData } from '../model';

export function VerseFloatingButtons() {
  const router = useAppNavigation();
  const { currentVerse } = useVerseData();
  const insets = useSafeAreaInsets();
  const adjustedBottom = Math.max(insets.bottom, semantics.safeArea.content.bottomMin);

  const verseContext = currentVerse
    ? {
        bookName: currentVerse.bookName,
        chapter: currentVerse.chapter,
        verse: currentVerse.verse,
        content: currentVerse.content,
      }
    : null;

  return (
    <>
      <ThemeToggleButton />

      <FloatingActionButton
        icon={(color) => <Ionicons name="grid" size={24} color={color} />}
        onPress={() => router.push('/category-selection')}
        positionStyle={[styles.categoryButton, { bottom: adjustedBottom }]}
      />

      <FloatingActionButton
        icon={(color) => <FontAwesome5 name="user-alt" size={22} color={color} />}
        onPress={() => router.push('/profile')}
        positionStyle={[styles.profileButton, { bottom: adjustedBottom + 70 }]}
      />

      <FloatingActionButton
        icon={(color) => <Ionicons name="flame" size={26} color={color} />}
        onPress={() => {
          useChatStore.getState().setPendingVerseContext(verseContext);
          router.push('/ai-chat');
        }}
        positionStyle={[styles.flameButton, { bottom: adjustedBottom }]}
      />
    </>
  );
}

const styles = StyleSheet.create({
  categoryButton: {
    position: 'absolute',
    left: 20,
    zIndex: semantics.zIndex.floating,
  },
  profileButton: {
    position: 'absolute',
    right: 20,
    zIndex: semantics.zIndex.floating,
  },
  flameButton: {
    position: 'absolute',
    right: 20,
    zIndex: semantics.zIndex.floating,
  },
});
