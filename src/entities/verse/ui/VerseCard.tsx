import { useRouter } from 'expo-router';
import React, { memo } from 'react';
import {
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  TextLayoutEvent,
  View,
  ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Asset, useColorScheme, useHaptic, useSemanticColor } from '@/shared';
import { components } from '@/shared/config';

import { CategoryVerse } from '../model/types';

interface VerseCardProps {
  verse: CategoryVerse;
  formattedReference: string;
  animatedStyle: StyleProp<ViewStyle>;
  isLiked: boolean;
  onToggleLike: () => void;
  maxLines?: number;
  onTextLayout?: (e: TextLayoutEvent) => void;
  isTruncated?: boolean;
  onShowMore?: () => void;
}

export const VerseCard = memo(function VerseCard({
  verse,
  formattedReference,
  animatedStyle,
  isLiked,
  onToggleLike,
  maxLines,
  onTextLayout,
  isTruncated,
  onShowMore,
}: VerseCardProps) {
  const router = useRouter();
  const haptic = useHaptic();
  const colors = useSemanticColor();
  const theme = useColorScheme() ?? 'light';
  const insets = useSafeAreaInsets();

  const likeColor = isLiked ? components.icon.like.on[theme] : components.icon.like.off[theme];
  const bottomPadding = Math.max(insets.bottom, 20);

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
            numberOfLines={maxLines}
            onTextLayout={onTextLayout}
          >
            {verse.content}
          </AppText>
        </View>

        {isTruncated && onShowMore && (
          <Pressable onPress={onShowMore}>
            <AppText typography="body1" style={styles.readMoreButtonText} allowFontScaling={false}>
              더보기
            </AppText>
          </Pressable>
        )}

        <AppText
          typography={Platform.OS === 'ios' ? 'h3' : 'h4'}
          allowFontScaling={false}
          style={styles.referenceText}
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
          onPress={onToggleLike}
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
