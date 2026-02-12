import { useRouter } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { type CategoryVerse, useLikedVersesStore } from '@/entities/verse';
import { primitives, semantics } from '@/shared/config';
import { useSemanticColor } from '@/shared/hooks';
import { AppText } from '@/shared/ui';

const BLAZE_500 = primitives.color.blaze[500];

interface SavedVerseCardProps {
  verse: CategoryVerse;
}

export function SavedVerseCard({ verse }: SavedVerseCardProps) {
  const router = useRouter();
  const colors = useSemanticColor();
  const toggleLike = useLikedVersesStore((s) => s.toggleLike);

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
    Alert.alert('말씀을 삭제하시겠습니까?', '보관함에서 말씀이 삭제됩니다.', [
      { text: '취소', style: 'cancel' },
      { text: '삭제', style: 'destructive', onPress: () => toggleLike(verse) },
    ]);
  }, [toggleLike, verse]);

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.bg.surface,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View style={styles.topRow}>
        <AppText typography="caption" colorToken="secondary">
          {reference}
        </AppText>
        <Pressable onPress={handleDelete} hitSlop={8}>
          <Trash2 size={20} color={BLAZE_500} />
        </Pressable>
      </View>

      <AppText typography="body1" numberOfLines={3} style={styles.content}>
        {verse.content}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: semantics.radius.lg,
    paddingHorizontal: 20,
    paddingVertical: 18,
    boxShadow: '0 1px 1px rgba(0, 0, 0, 0.01)',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: semantics.spacing.sm,
  },
  content: {
    lineHeight: 24,
  },
});
