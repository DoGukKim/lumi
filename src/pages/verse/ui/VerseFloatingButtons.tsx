import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet } from 'react-native';

import { useChatStore, type VerseContext } from '@/features/ai-chat';
import { ThemeToggle } from '@/features/theme';
import { FloatingActionButton } from '@/shared';
import { semantics } from '@/shared/config';

interface VerseFloatingButtonsProps {
  adjustedBottom: number;
  verseContext?: VerseContext | null;
}

export function VerseFloatingButtons({ adjustedBottom, verseContext }: VerseFloatingButtonsProps) {
  const router = useRouter();

  return (
    <>
      <ThemeToggle />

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
          useChatStore.getState().createRoom();
          router.push({
            pathname: '/ai-chat',
            params: verseContext
              ? {
                  bookName: verseContext.bookName,
                  chapter: String(verseContext.chapter),
                  verse: String(verseContext.verse),
                  content: verseContext.content,
                }
              : undefined,
          });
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
