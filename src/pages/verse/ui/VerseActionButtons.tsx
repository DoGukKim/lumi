import { Ionicons } from '@expo/vector-icons';
import { useCallback } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { formatVerseReference, type Verse } from '@/entities/verse';
import { useCopyVerse } from '@/features/verse-copy';
import { useVerseLikeInteraction } from '@/features/verse-like';
import { semantics, useSemanticColor } from '@/shared';

interface VerseActionButtonsProps {
  verse: Verse;
  onLikeAnimation: () => void;
}

export function VerseActionButtons({ verse, onLikeAnimation }: VerseActionButtonsProps) {
  const colors = useSemanticColor();
  const { isLiked, toggleLike } = useVerseLikeInteraction(verse, { onLikeAnimation });
  const { copyVerse } = useCopyVerse();

  const handleCopy = useCallback(() => {
    copyVerse(verse.content, formatVerseReference(verse));
  }, [verse, copyVerse]);

  return (
    <View style={[styles.actionButtons]}>
      <Pressable
        onPress={handleCopy}
        accessibilityLabel="클립보드에 복사"
        accessibilityHint="현재 말씀을 클립보드에 복사합니다."
        accessibilityRole="button"
      >
        <Ionicons name="copy-outline" size={32} color={colors.text.primary} />
      </Pressable>
      <Pressable
        onPress={toggleLike}
        accessibilityLabel={isLiked ? '좋아요 취소' : '좋아요'}
        accessibilityHint={
          isLiked ? '보관함에서 말씀을 제거합니다.' : '보관함에 말씀을 저장합니다.'
        }
        accessibilityRole="button"
      >
        <Ionicons
          name={isLiked ? 'heart' : 'heart-outline'}
          size={36}
          color={isLiked ? colors.primary.main : colors.text.primary}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  actionButtons: {
    position: 'absolute',
    bottom: '15%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: semantics.spacing['xl'],
  },
});
