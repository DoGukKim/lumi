import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { memo, useCallback } from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import { AppText, useSemanticColor } from '@/shared';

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

  const handleLikePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleLike(verse.id);
  }, [toggleLike, verse.id]);

  return (
    <Animated.View style={[styles.card, animatedStyle]}>
      <View style={styles.verseContainer}>
        <AppText variant="st6">{verse.content}</AppText>
      </View>
      <AppText>- {formattedReference}</AppText>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <Pressable
          style={styles.actionButton}
          onPress={() => alert('Shared!')}
          accessibilityLabel="공유하기"
          accessibilityHint="현재 말씀을 공유합니다."
          accessibilityRole="button"
        >
          <Ionicons name="share-outline" size={32} color={colors.text.primary} />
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
            size={32}
            color={isLiked ? '#e74c3c' : colors.text.primary}
          />
        </Pressable>
      </View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  card: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  verseContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 40,
    marginTop: 16,
  },
  actionButton: {
    padding: 10,
  },
});
