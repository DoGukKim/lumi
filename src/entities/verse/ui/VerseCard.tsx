import { useRouter } from 'expo-router';
import React, { memo } from 'react';
import {
  NativeSyntheticEvent,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  TextLayoutEventData,
  View,
  ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Asset, useColorScheme, useSemanticColor } from '@/shared';
import { components } from '@/shared/config';

import { CategoryVerse } from '../model/types';
import { ReadMoreGradient } from './ReadMoreGradient';

interface VerseCardProps {
  verse: CategoryVerse;
  formattedReference: string;
  animatedStyle: StyleProp<ViewStyle>;
  isLiked: boolean;
  onToggleLike: () => void;
  maxLines?: number;
  onTextLayout?: (e: NativeSyntheticEvent<TextLayoutEventData>) => void;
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
        <View style={styles.verseTextWrapper}>
          <AppText
            typography="h2"
            style={styles.verseText}
            lineBreakStrategyIOS="hangul-word"
            allowFontScaling={false}
            numberOfLines={maxLines}
            onTextLayout={onTextLayout}
          >
            {verse.content}
          </AppText>
          {isTruncated && onShowMore && <ReadMoreGradient onPress={onShowMore} />}
        </View>
        <AppText typography={Platform.OS === 'ios' ? 'h3' : 'h4'} allowFontScaling={false}>
          - {formattedReference} -
        </AppText>
      </View>

      {/* Action Buttons */}
      <View style={[styles.actionButtons, { paddingBottom: bottomPadding }]}>
        <Pressable
          style={styles.actionButton}
          onPress={() => {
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
          style={styles.actionButton}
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
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 20,
  },
  actionButtons: {
    position: 'absolute',
    bottom: '10%',
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  actionButton: {
    // Asset.Icon 프레임(56px)이 충분한 터치 영역을 제공하므로 패딩 제거
  },
  verseTextWrapper: {
    position: 'relative',
  },
  verseText: {
    textAlign: 'center',
    fontWeight: '600',
  },
});
