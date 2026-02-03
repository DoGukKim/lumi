import { Ionicons } from '@expo/vector-icons';
import React, { memo, useCallback } from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, useSemanticColor } from '@/shared';
import { useHaptic } from '@/shared/hooks/use-haptic';

import { CategoryVerseContent } from '../model/types';
import { useIsVerseLiked, useLikedVersesStore } from '../model/useLikedVersesStore';

interface VerseCardProps {
  verse: CategoryVerseContent;
  formattedReference: string;
  animatedStyle: StyleProp<ViewStyle>;
}

export const VerseCard = memo(function VerseCard({
  verse,
  formattedReference,
  animatedStyle,
}: VerseCardProps) {
  const isLiked = useIsVerseLiked(verse.id);
  const toggleLike = useLikedVersesStore((state) => state.toggleLike);
  const colors = useSemanticColor();
  const haptic = useHaptic();

  const handleLikePress = useCallback(() => {
    haptic('light');
    toggleLike(verse);
  }, [toggleLike, verse, haptic]);

  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 20);

  return (
    <Animated.View style={[styles.card, animatedStyle]}>
      <View style={styles.verseContainer}>
        <AppText
          typography="h2"
          style={styles.verseText}
          lineBreakStrategyIOS="hangul-word"
          allowFontScaling={false}
        >
          {verse.content}
        </AppText>
        <AppText typography="h3" allowFontScaling={false}>
          - {formattedReference} -
        </AppText>
      </View>

      {/* Action Buttons */}
      <View style={[styles.actionButtons, { paddingBottom: bottomPadding }]}>
        <Pressable
          style={styles.actionButton}
          onPress={() => alert('Shared!')}
          accessibilityLabel="공유하기"
          accessibilityHint="현재 말씀을 공유합니다."
          accessibilityRole="button"
        >
          <Ionicons name="share-outline" size={36} color={colors.text.primary} />
        </Pressable>
        <Pressable
          style={styles.actionButton}
          onPress={handleLikePress}
          accessibilityLabel={isLiked ? '좋아요 취소' : '좋아요'}
          accessibilityHint={
            isLiked ? '보관함에서 말씀을 제거합니다.' : '보관함에 말씀을 저장합니다.'
          }
          accessibilityRole="button"
        >
          <Ionicons
            name={isLiked ? 'heart' : 'heart-outline'}
            size={36}
            color={isLiked ? colors.feedback.error : colors.text.primary}
          />
        </Pressable>
      </View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  card: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  verseContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  actionButtons: {
    position: 'absolute',
    bottom: '10%',
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  actionButton: {
    padding: 10,
  },
  verseText: {
    textAlign: 'center',
    fontWeight: '600',
    letterSpacing: 1,
  },
});
