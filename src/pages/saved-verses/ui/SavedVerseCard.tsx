import { Trash2 } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { type CategoryVerse, useLikedVersesStore } from '@/entities/verse';
import { AppText, primitives, semantics, useAppNavigation, useSemanticColor } from '@/shared';

const BLAZE_500 = primitives.color.blaze[500];
const PRESS_SCALE = 0.96;

interface SavedVerseCardProps {
  verse: CategoryVerse;
}

export function SavedVerseCard({ verse }: SavedVerseCardProps) {
  const router = useAppNavigation();
  const colors = useSemanticColor();
  const toggleLike = useLikedVersesStore((s) => s.toggleLike);
  const scale = useSharedValue(1);

  const reference = `${verse.book_name} ${verse.chapter}:${verse.verse}`;

  const handlePress = useCallback(() => {
    router.push({
      pathname: '/verse-detail',
      params: {
        content: verse.content,
        reference,
      },
    });
  }, [router, verse.content, reference]);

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
          },
        ]}
      >
        <View style={styles.topRow}>
          <View style={styles.contentContainer}>
            <AppText typography="body1" numberOfLines={2} lineBreakStrategyIOS="hangul-word">
              {verse.content}
            </AppText>
          </View>

          <Pressable onPress={handleDelete} hitSlop={10}>
            <Trash2 size={22} color={BLAZE_500} />
          </Pressable>
        </View>

        <AppText typography="label" colorToken="secondary">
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
    boxShadow: semantics.shadow.card,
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
