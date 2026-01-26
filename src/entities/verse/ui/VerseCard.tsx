import { Ionicons } from '@expo/vector-icons';
import React, { memo } from 'react';
import { Platform, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import { COLORS } from '@/shared/config';

import { CategoryVerseContent } from '../model/types';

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
  // Split verse content into words for proper word-wrapping
  const words = verse.content.split(' ');

  return (
    <Animated.View style={[styles.card, animatedStyle]}>
      <View style={styles.verseContainer}>
        {words.map((word, index) => (
          <Text key={`${index}-${word}`} style={styles.verseText}>
            {word}
            {index < words.length - 1 ? ' ' : ''}
          </Text>
        ))}
      </View>
      <Text style={styles.referenceText}>- {formattedReference}</Text>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <Pressable style={styles.actionButton} onPress={() => alert('Shared!')}>
          <Ionicons name="share-outline" size={32} color={COLORS.content} />
        </Pressable>
        <Pressable style={styles.actionButton} onPress={() => alert('Liked!')}>
          <Ionicons name="heart-outline" size={32} color={COLORS.content} />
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
    gap: 24,
  },
  verseContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
  },
  verseText: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 44,
    color: COLORS.content,
    fontFamily: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }),
  },
  referenceText: {
    fontSize: 16,
    color: COLORS.content,
    opacity: 0.7,
    fontStyle: 'italic',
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
