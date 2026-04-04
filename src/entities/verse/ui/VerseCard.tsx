import { Ionicons } from '@expo/vector-icons';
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

import {
  AppText,
  components,
  SAFE_AREA_BOTTOM_MIN,
  useSemanticColor,
  useTextTruncation,
} from '@/shared';

import { formatVerseReference } from '../lib';
import { Verse } from '../model/types';

const LARGE_FONT_THRESHOLD = 1.2;
const MAX_LINES_LARGE_FONT = 5;
const MAX_LINES_DEFAULT = 7;

interface VerseCardProps {
  verse: Verse;
  swipeAnimatedStyle: StyleProp<ViewStyle>;
  insets: { top: number; bottom: number };
  isLiked: boolean;
  onToggleLike: () => void;
  onCopy: () => void;
  onShowMore: () => void;
}

export function VerseCard({
  verse,
  swipeAnimatedStyle,
  insets,
  isLiked,
  onToggleLike,
  onCopy,
  onShowMore,
}: VerseCardProps) {
  const formattedReference = formatVerseReference(verse);
  const colors = useSemanticColor();

  const { fontScale } = useWindowDimensions();
  const maxLines = fontScale >= LARGE_FONT_THRESHOLD ? MAX_LINES_LARGE_FONT : MAX_LINES_DEFAULT;
  const { isTruncated, onTextLayout, numberOfLines } = useTextTruncation(maxLines);

  const likeColor = isLiked ? colors.primary.main : colors.text.primary;
  const bottomPadding = Math.max(insets.bottom, SAFE_AREA_BOTTOM_MIN);

  return (
    <Animated.View
      style={[
        styles.card,
        swipeAnimatedStyle,
        { paddingTop: insets.top, paddingBottom: insets.bottom },
      ]}
    >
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
            <AppText typography="subtitle2" style={styles.readMoreButtonText}>
              더보기
            </AppText>
          </Pressable>
        )}

        <AppText
          typography="subtitle1"
          style={[styles.referenceText, { color: colors.text.secondary }]}
        >
          - {formattedReference} -
        </AppText>
      </View>

      <View style={[styles.actionButtons, { paddingBottom: bottomPadding }]}>
        <Pressable
          onPress={onCopy}
          accessibilityLabel="클립보드에 복사"
          accessibilityHint="현재 말씀을 클립보드에 복사합니다."
          accessibilityRole="button"
        >
          <Ionicons name="copy-outline" size={32} color={colors.text.primary} />
        </Pressable>
        <Pressable
          onPress={onToggleLike}
          accessibilityLabel={isLiked ? '좋아요 취소' : '좋아요'}
          accessibilityHint={
            isLiked ? '보관함에서 말씀을 제거합니다.' : '보관함에 말씀을 저장합니다.'
          }
          accessibilityRole="button"
        >
          <Ionicons name={isLiked ? 'heart' : 'heart-outline'} size={36} color={likeColor} />
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  verseContainer: {
    alignItems: 'center',
    paddingHorizontal: components.screen.paddingHorizontal,
  },
  actionButtons: {
    position: 'absolute',
    bottom: '15%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 26,
  },
  verseText: {
    textAlign: 'center',
    fontWeight: '600',
  },
  referenceText: {
    marginTop: 8,
    textAlign: 'center',
  },
  readMoreButtonText: {
    opacity: 0.6,
    textDecorationLine: 'underline',
    marginTop: 3,
  },
});
