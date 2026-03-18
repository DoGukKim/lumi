import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import React, { useCallback } from 'react';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  applyWordBreak,
  AppText,
  components,
  haptic,
  Logger,
  SAFE_AREA_BOTTOM_MIN,
  useColorScheme,
  useSemanticColor,
  useToast,
} from '@/shared';

import { useVerseTruncation } from '../lib/useVerseTruncation';
import { Verse } from '../model/types';
import { useVerseLikeInteraction } from '../model/useVerseLikeInteraction';

const LARGE_FONT_THRESHOLD = 1.2;
const MAX_LINES_LARGE_FONT = 5;
const MAX_LINES_DEFAULT = 7;

interface VerseCardProps {
  verse: Verse;
  swipeAnimatedStyle: StyleProp<ViewStyle>;
  onLikeAnimation?: () => void;
}

export const VerseCard = React.memo(function VerseCard({
  verse,
  swipeAnimatedStyle,
  onLikeAnimation,
}: VerseCardProps) {
  const formattedReference = `${verse.bookName} ${verse.chapter}:${verse.verse}`;
  const colors = useSemanticColor();
  const rawTheme = useColorScheme();
  const theme = rawTheme === 'light' || rawTheme === 'dark' ? rawTheme : 'light';
  const insets = useSafeAreaInsets();
  const toast = useToast();

  const { isLiked, toggleLike } = useVerseLikeInteraction(verse, {
    onLikeAnimation,
  });

  const { fontScale } = useWindowDimensions();
  const maxLines = fontScale >= LARGE_FONT_THRESHOLD ? MAX_LINES_LARGE_FONT : MAX_LINES_DEFAULT;
  const { isTruncated, onTextLayout, numberOfLines } = useVerseTruncation(maxLines, verse.id);

  const likeColor = isLiked ? components.icon.like.on[theme] : components.icon.like.off[theme];
  const bottomPadding = Math.max(insets.bottom, SAFE_AREA_BOTTOM_MIN);

  function handleShowMore() {
    router.push({
      pathname: '/verse-detail',
      params: {
        content: verse.content,
        reference: formattedReference,
      },
    });
  }

  const handleCopy = useCallback(async () => {
    haptic('light');
    try {
      const text = `"${verse.content}"\n\n- ${formattedReference} -`;
      await Clipboard.setStringAsync(text);
      haptic('success');
      toast.show({ message: '말씀이 클립보드에 복사되었습니다.' });
    } catch (error) {
      Logger.error('Copy to clipboard failed:', error);
      toast.show({ message: '텍스트 복사에 실패했습니다.' });
    }
  }, [verse.content, formattedReference, toast]);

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
          typography="headlineMedium"
          style={[styles.verseText, { letterSpacing: Platform.OS === 'ios' ? 0.5 : 0 }]}
          lineBreakStrategyIOS="hangul-word"
          numberOfLines={numberOfLines}
          onTextLayout={onTextLayout}
        >
          {applyWordBreak(verse.content)}
        </AppText>

        {isTruncated && (
          <Pressable onPress={handleShowMore}>
            <AppText typography="titleSmall" style={styles.readMoreButtonText}>
              더보기
            </AppText>
          </Pressable>
        )}

        <AppText
          typography="titleMedium"
          style={[styles.referenceText, { color: colors.text.secondary }]}
        >
          - {formattedReference} -
        </AppText>
      </View>

      <View style={[styles.actionButtons, { paddingBottom: bottomPadding }]}>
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
          <Ionicons name={isLiked ? 'heart' : 'heart-outline'} size={36} color={likeColor} />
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
    alignItems: 'center',
    paddingHorizontal: 20,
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
