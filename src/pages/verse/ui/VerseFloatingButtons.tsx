import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet } from 'react-native';

import { ThemeToggle } from '@/features/theme';
import { FloatingActionButton } from '@/shared/ui';

interface VerseFloatingButtonsProps {
  adjustedBottom: number;
}

export function VerseFloatingButtons({ adjustedBottom }: VerseFloatingButtonsProps) {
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
        icon={(color) => <Ionicons name="flame" size={27} color={color} />}
        onPress={() => router.push('/profile')}
        positionStyle={[styles.flameButton, { bottom: adjustedBottom }]}
      />
    </>
  );
}

const styles = StyleSheet.create({
  categoryButton: {
    position: 'absolute',
    left: 20,
    zIndex: 10,
  },
  profileButton: {
    position: 'absolute',
    right: 20,
    zIndex: 10,
  },
  flameButton: {
    position: 'absolute',
    right: 20,
    zIndex: 10,
  },
});
