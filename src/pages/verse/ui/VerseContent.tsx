import React from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { GestureDetector, type GestureType } from 'react-native-gesture-handler';

import { type CategoryVerse, VerseCard } from '@/entities/verse';
import { Loading, semantics } from '@/shared';

interface VerseContentProps {
  gesture: GestureType;
  verse: CategoryVerse;
  formattedReference: string;
  animatedStyle: StyleProp<ViewStyle>;
  isApiFetching: boolean;
  onLikeAnimation?: () => void;
}

export function VerseContent({
  gesture,
  verse,
  formattedReference,
  animatedStyle,
  isApiFetching,
  onLikeAnimation,
}: VerseContentProps) {
  return (
    <GestureDetector gesture={gesture}>
      <View style={styles.contentContainer}>
        <View style={[styles.centered, isApiFetching ? { opacity: 0.3 } : undefined]}>
          <VerseCard
            verse={verse}
            formattedReference={formattedReference}
            animatedStyle={animatedStyle}
            onLikeAnimation={onLikeAnimation}
          />
        </View>

        {!!isApiFetching && (
          <View style={styles.loadingOverlay}>
            <Loading size="large" accessibilityLabel="추가 로딩 중" />
          </View>
        )}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: semantics.zIndex.floating,
  },
});
