import type { ReactNode } from 'react';
import {
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';

import { AppText, components, semantics, useTextTruncation } from '@/shared';

import { formatVerseReference } from '../lib';
import { Verse } from '../model/types';

const LARGE_FONT_THRESHOLD = 1.2;
const MAX_LINES_LARGE_FONT = 5;
const MAX_LINES_DEFAULT = 7;

interface VerseCardProps {
  verse: Verse;
  swipeAnimatedStyle: StyleProp<ViewStyle>;
  onShowMore: () => void;
  actionSlot?: ReactNode;
}

export function VerseCard({ verse, swipeAnimatedStyle, onShowMore, actionSlot }: VerseCardProps) {
  const formattedReference = formatVerseReference(verse);

  const { fontScale } = useWindowDimensions();
  const maxLines = fontScale >= LARGE_FONT_THRESHOLD ? MAX_LINES_LARGE_FONT : MAX_LINES_DEFAULT;
  const { isTruncated, onTextLayout, numberOfLines } = useTextTruncation(maxLines);

  return (
    <Animated.View style={[styles.card, swipeAnimatedStyle]}>
      <View style={styles.verseContainer}>
        <AppText
          typography="title2"
          style={[styles.verseText, { letterSpacing: Platform.OS === 'ios' ? 0.5 : 0 }]}
          lineBreakStrategyIOS="hangul-word"
          numberOfLines={numberOfLines}
          onTextLayout={onTextLayout}
        >
          {verse.content}
        </AppText>

        {isTruncated && (
          <Pressable onPress={onShowMore}>
            <AppText
              typography="subtitle2"
              colorToken="secondary"
              style={styles.readMoreButtonText}
            >
              더보기
            </AppText>
          </Pressable>
        )}

        <AppText typography="subtitle1" colorToken="secondary" style={styles.referenceText}>
          - {formattedReference} -
        </AppText>
      </View>

      {actionSlot}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verseContainer: {
    alignItems: 'center',
    paddingHorizontal: components.screen.paddingHorizontal,
  },
  verseText: {
    textAlign: 'center',
  },
  referenceText: {
    marginTop: semantics.spacing['xs'],
  },
  readMoreButtonText: {
    opacity: 0.8,
    textDecorationLine: 'underline',
    marginTop: semantics.spacing['2xs'],
  },
});
