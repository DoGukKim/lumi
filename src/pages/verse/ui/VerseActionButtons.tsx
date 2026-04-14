import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { formatVerseReference, type Verse } from '@/entities/verse';
import { useCopyVerse } from '@/features/copy-verse';
import { useVerseLikeInteraction } from '@/features/like-verse';
import { semantics, useSemanticColor } from '@/shared/config';

interface VerseActionButtonsProps {
  verse: Verse;
  onLike: () => void;
}

export function VerseActionButtons({ verse, onLike }: VerseActionButtonsProps) {
  const colors = useSemanticColor();
  const { copyVerse } = useCopyVerse();
  const { isLiked, toggleLike } = useVerseLikeInteraction(verse, { onLike });

  function handleCopy() {
    copyVerse({ content: verse.content, reference: formatVerseReference(verse) });
  }

  return (
    <View style={styles.actionButtons}>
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
    bottom: '18%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: semantics.spacing['xl'],
  },
});
