import { useRouter } from 'expo-router';
import React from 'react';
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
  Asset,
  components,
  haptic,
  semantics,
  useColorScheme,
  useSemanticColor,
} from '@/shared';

import { CategoryVerse } from '../model/types';
import { useVerseLikeInteraction } from '../model/useVerseLikeInteraction';
import { useVerseTruncation } from '../model/useVerseTruncation';
import { VerseHeartOverlay } from './VerseHeartOverlay';

const LARGE_FONT_THRESHOLD = 1.2;
const MAX_LINES_LARGE_FONT = 5;
const MAX_LINES_DEFAULT = 7;

interface VerseCardProps {
  verse: CategoryVerse;
  formattedReference: string;
  animatedStyle: StyleProp<ViewStyle>;
}

export function VerseCard({ verse, formattedReference, animatedStyle }: VerseCardProps) {
  const router = useRouter();
  const colors = useSemanticColor();
  const theme = useColorScheme() ?? 'light';
  const insets = useSafeAreaInsets();

  const { isLiked, showLikeAnimation, toggleLike, handleAnimationFinish } =
    useVerseLikeInteraction(verse);

  const { fontScale } = useWindowDimensions();
  const maxLines = fontScale >= LARGE_FONT_THRESHOLD ? MAX_LINES_LARGE_FONT : MAX_LINES_DEFAULT;
  const { isTruncated, onTextLayout, numberOfLines } = useVerseTruncation(maxLines, verse.id);

  const likeColor = isLiked ? components.icon.like.on[theme] : components.icon.like.off[theme];
  const bottomPadding = Math.max(insets.bottom, semantics.safeArea.content.bottomMin);

  function handleShowMore() {
    router.push({
      pathname: '/verse-detail',
      params: {
        content: verse.content,
        reference: formattedReference,
      },
    });
  }

  return (
    <Animated.View
      style={[styles.card, animatedStyle, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
    >
      <View style={styles.verseContainer}>
        <View>
          <AppText
            typography="h2"
            style={[styles.verseText, { letterSpacing: Platform.OS === 'ios' ? 0.5 : 0 }]}
            lineBreakStrategyIOS="hangul-word"
            allowFontScaling={false}
            numberOfLines={numberOfLines}
            onTextLayout={onTextLayout}
          >
            {applyWordBreak(verse.content)}
          </AppText>
        </View>

        {isTruncated && (
          <Pressable onPress={handleShowMore}>
            <AppText
              typography="bodyBold"
              style={styles.readMoreButtonText}
              allowFontScaling={false}
            >
              더보기
            </AppText>
          </Pressable>
        )}

        <AppText
          typography="h4"
          allowFontScaling={false}
          style={[styles.referenceText, { color: colors.text.secondary }]}
        >
          - {formattedReference} -
        </AppText>
      </View>

      <View style={[styles.actionButtons, { paddingBottom: bottomPadding }]}>
        <Pressable
          onPress={() => {
            haptic('light');
            router.push({
              pathname: '/share-verse',
              params: {
                verseId: verse.id.toString(),
                content: verse.content,
                reference: formattedReference,
              },
            });
          }}
          accessibilityLabel="공유하기"
          accessibilityHint="현재 말씀을 공유합니다."
          accessibilityRole="button"
        >
          <Asset.Icon
            name="share-outline"
            frameShape={Asset.frameShape.SquareLarge}
            color={colors.text.primary}
            backgroundColor="transparent"
          />
        </Pressable>
        <Pressable
          onPress={toggleLike}
          accessibilityLabel={isLiked ? '좋아요 취소' : '좋아요'}
          accessibilityHint={
            isLiked ? '보관함에서 말씀을 제거합니다.' : '보관함에 말씀을 저장합니다.'
          }
          accessibilityRole="button"
        >
          <Asset.Icon
            name={isLiked ? 'heart' : 'heart-outline'}
            frameShape={Asset.frameShape.SquareLarge}
            color={likeColor}
            backgroundColor="transparent"
          />
        </Pressable>
      </View>

      <VerseHeartOverlay isVisible={showLikeAnimation} onFinish={handleAnimationFinish} />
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
    paddingHorizontal: 20,
  },
  actionButtons: {
    position: 'absolute',
    bottom: '13%',
    flexDirection: 'row',
    gap: 10,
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
