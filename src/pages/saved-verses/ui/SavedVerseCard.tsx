import { router } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { useLikedVersesStore, type Verse } from '@/entities/verse';
import {
  AppText,
  HIT_SLOP_MD,
  PRESS_SCALE,
  primitives,
  semantics,
  useSemanticColor,
} from '@/shared';

const ORANGE_500 = primitives.color.orange[500];

interface SavedVerseCardProps {
  verse: Verse;
}

export function SavedVerseCard({ verse }: SavedVerseCardProps) {
  const colors = useSemanticColor();
  const toggleLike = useLikedVersesStore((s) => s.toggleLike);
  const scale = useSharedValue(1);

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
    Alert.alert('말씀을 삭제하시겠어요?', '보관함에서 말씀이 삭제돼요.', [
      { text: '취소', style: 'cancel' },
      { text: '삭제', style: 'destructive', onPress: () => toggleLike(verse) },
    ]);
  }, [toggleLike, verse]);

  const handlePressIn = useCallback(() => {
    scale.value = withTiming(PRESS_SCALE, { duration: 100 });
  }, [scale]);

  const handlePressOut = useCallback(() => {
    scale.value = withTiming(1, { duration: 100 });
  }, [scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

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
            <Trash2 size={22} color={ORANGE_500} />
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
