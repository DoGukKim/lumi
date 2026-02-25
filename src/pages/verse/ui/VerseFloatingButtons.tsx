import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet } from 'react-native';

import { useChatStore, type VerseContext } from '@/features/ai-chat';
import { ThemeToggle } from '@/features/theme';
import { FloatingActionButton, semantics, useAppNavigation } from '@/shared';

interface VerseFloatingButtonsProps {
  adjustedBottom: number;
  verseContext?: VerseContext | null;
}

export function VerseFloatingButtons({ adjustedBottom, verseContext }: VerseFloatingButtonsProps) {
  const router = useAppNavigation();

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
          useChatStore.getState().createRoom(verseContext ?? null);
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
