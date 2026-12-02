import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useChatStore } from '@/entities/chat';
import type { Verse } from '@/entities/verse';
import { semantics } from '@/shared/config';
import { SAFE_AREA_BOTTOM_MIN } from '@/shared/lib/useScreenLayout';
import { FloatingActionButton } from '@/shared/ui/floating-action-button';

interface VerseFloatingButtonsProps {
  currentVerse: Verse | null;
}

export function VerseFloatingButtons({ currentVerse }: VerseFloatingButtonsProps) {
  const prepareNewRoom = useChatStore((state) => state.prepareNewRoom);

  const insets = useSafeAreaInsets();
  const adjustedBottom = Math.max(insets.bottom, SAFE_AREA_BOTTOM_MIN);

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
      <FloatingActionButton
        icon={(color) => <Ionicons name="grid" size={26} color={color} />}
        onPress={() => router.push('/verse-category')}
        positionStyle={[styles.categoryButton, { bottom: adjustedBottom }]}
      />

      <FloatingActionButton
        icon={(color) => <FontAwesome5 name="user-alt" size={24} color={color} />}
        onPress={() => router.push('/profile')}
        positionStyle={[styles.profileButton, { bottom: adjustedBottom + 70 }]}
      />

      <FloatingActionButton
        icon={(color) => <Ionicons name="chatbubble" size={26} color={color} />}
        onPress={() => {
          prepareNewRoom(verseContext);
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
    left: semantics.spacing['lg'],
    zIndex: semantics.zIndex.floating,
  },
  profileButton: {
    position: 'absolute',
    right: semantics.spacing['lg'],
    zIndex: semantics.zIndex.floating,
  },
  flameButton: {
    position: 'absolute',
    right: semantics.spacing['lg'],
    zIndex: semantics.zIndex.floating,
  },
});
