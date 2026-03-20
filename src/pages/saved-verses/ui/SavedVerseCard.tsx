import { router } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { useLikedVersesStore, type Verse } from '@/entities/verse';
import {
  AppText,
  confirmDelete,
  HIT_SLOP_MD,
  semantics,
  usePressAnimation,
  useSemanticColor,
} from '@/shared';

interface SavedVerseCardProps {
  verse: Verse;
}

export function SavedVerseCard({ verse }: SavedVerseCardProps) {
  const colors = useSemanticColor();
  const toggleLike = useLikedVersesStore((s) => s.toggleLike);
  const { animatedStyle, handlePressIn, handlePressOut } = usePressAnimation();

  const reference = `${verse.bookName} ${verse.chapter}:${verse.verse}`;

  const handlePress = useCallback(() => {
    router.push({
      pathname: '/verse-detail',
      params: {
        content: verse.content,
        reference,
      },
    });
  }, [verse.content, reference]);

  const handleDelete = useCallback(() => {
    confirmDelete({
      title: '말씀을 삭제하시겠어요?',
      message: '보관함에서 말씀이 삭제돼요.',
      onConfirm: () => toggleLike(verse),
    });
  }, [toggleLike, verse]);

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        style={[
          styles.card,
          {
            backgroundColor: colors.bg.surface,
            boxShadow: colors.shadow.card,
          },
        ]}
      >
        <View style={styles.topRow}>
          <View style={styles.contentContainer}>
            <AppText typography="bodyLarge" numberOfLines={2} lineBreakStrategyIOS="hangul-word">
              {verse.content}
            </AppText>
          </View>

          <Pressable onPress={handleDelete} hitSlop={HIT_SLOP_MD}>
            <Trash2 size={22} color={colors.primary.main} />
          </Pressable>
        </View>

        <AppText typography="labelLarge" colorToken="secondary">
          {reference}
        </AppText>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {},
  card: {
    borderRadius: semantics.radius.lg,
    paddingHorizontal: semantics.spacing.lg,
    paddingVertical: semantics.spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: semantics.spacing.sm,
  },
  contentContainer: {
    flex: 1,
    paddingRight: semantics.spacing['xs'],
  },
});
