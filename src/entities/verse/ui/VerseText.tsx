import { Platform, Pressable, StyleSheet, useWindowDimensions } from 'react-native';

import { semantics } from '@/shared/config';
import { useTextTruncation } from '@/shared/lib/useTextTruncation';
import { AppText } from '@/shared/ui/app-text';

import type { Verse } from '../model/types';

const LARGE_FONT_THRESHOLD = 1.2;
const MAX_LINES_LARGE_FONT = 5;
const MAX_LINES_DEFAULT = 7;

interface VerseTextProps {
  verse: Verse;
  onShowMore: () => void;
}

export function VerseText({ verse, onShowMore }: VerseTextProps) {
  const { fontScale } = useWindowDimensions();
  const maxLines = fontScale >= LARGE_FONT_THRESHOLD ? MAX_LINES_LARGE_FONT : MAX_LINES_DEFAULT;
  const { isTruncated, onTextLayout, numberOfLines } = useTextTruncation(maxLines);

  return (
    <>
      <AppText
        typography="title2"
        style={[styles.text, { letterSpacing: Platform.OS === 'ios' ? 0.5 : 0 }]}
        lineBreakStrategyIOS="hangul-word"
        numberOfLines={numberOfLines}
        onTextLayout={onTextLayout}
      >
        {verse.content}
      </AppText>

      {isTruncated && (
        <Pressable onPress={onShowMore}>
          <AppText typography="subtitle2" colorToken="secondary" style={styles.showMoreText}>
            더보기
          </AppText>
        </Pressable>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  text: {
    textAlign: 'center',
  },
  showMoreText: {
    opacity: 0.8,
    textDecorationLine: 'underline',
    marginTop: semantics.spacing['2xs'],
  },
});
