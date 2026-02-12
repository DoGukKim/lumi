import React from 'react';
import {
  type NativeSyntheticEvent,
  StyleSheet,
  type TextLayoutEventData,
  View,
} from 'react-native';
import { GestureDetector, type GestureType } from 'react-native-gesture-handler';
import { type AnimatedStyle } from 'react-native-reanimated';

import { type CategoryVerse, VerseCard } from '@/entities/verse';
import { Loading } from '@/shared/ui';

interface VerseContentProps {
  gesture: GestureType;
  verse: CategoryVerse;
  formattedReference: string;
  animatedStyle: AnimatedStyle;
  isLiked: boolean;
  onToggleLike: () => void;
  maxLines: number;
  onTextLayout: (e: NativeSyntheticEvent<TextLayoutEventData>) => void;
  isTruncated: boolean;
  onShowMore: () => void;
  isApiFetching: boolean;
}

export function VerseContent({
  gesture,
  verse,
  formattedReference,
  animatedStyle,
  isLiked,
  onToggleLike,
  maxLines,
  onTextLayout,
  isTruncated,
  onShowMore,
  isApiFetching,
}: VerseContentProps) {
  return (
    <GestureDetector gesture={gesture}>
      <View style={styles.contentContainer}>
        <View style={[styles.centered, isApiFetching ? { opacity: 0.3 } : undefined]}>
          <VerseCard
            verse={verse}
            formattedReference={formattedReference}
            animatedStyle={animatedStyle}
            isLiked={isLiked}
            onToggleLike={onToggleLike}
            maxLines={maxLines}
            onTextLayout={onTextLayout}
            isTruncated={isTruncated}
            onShowMore={onShowMore}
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
    zIndex: 10,
  },
});
