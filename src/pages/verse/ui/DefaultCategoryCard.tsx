import React from 'react';
import { Pressable, View } from 'react-native';

import { useSemanticColor } from '@/shared/hooks';
import { AppText, Asset } from '@/shared/ui';

import { styles } from './VerseScreen.styles';

interface DefaultCategoryCardProps {
  type: 'all' | 'liked';
  isSelected: boolean;
  onPress: () => void;
  likedCount?: number;
}

/**
 * "모든 주제" 또는 "마음에 새긴 말씀" 기본 카테고리 카드
 */
export function DefaultCategoryCard({
  type,
  isSelected,
  onPress,
  likedCount = 0,
}: DefaultCategoryCardProps) {
  const colors = useSemanticColor();

  const isAllType = type === 'all';
  const label = isAllType ? '모든 주제' : '마음에 새긴 말씀';
  const emoji = isAllType ? '✨' : '❤️';
  const accessibilityLabel = isAllType ? '모든 주제 카테고리' : '마음에 새긴 말씀 카테고리';

  return (
    <Pressable
      style={[
        styles.defaultCategoryCard,
        { backgroundColor: colors.bg.surface },
        isSelected && [styles.defaultCategoryCardSelected, { borderColor: colors.primary.main }],
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: isSelected }}
    >
      <AppText typography="label" style={{ color: colors.text.primary, fontWeight: '600' }}>
        {label}
      </AppText>

      {!isAllType && (
        <AppText typography="caption" style={{ color: colors.text.muted, marginTop: 2 }}>
          {likedCount}개 저장됨
        </AppText>
      )}

      {isSelected && (
        <Asset.Icon
          name="checkmark"
          frameShape={Asset.frameShape.CircleXSmall}
          backgroundColor={colors.primary.main}
          color={colors.text.inverse}
          style={styles.selectedBadge}
        />
      )}

      <View style={styles.defaultCategoryIcon}>
        <AppText style={styles.iconEmoji}>{emoji}</AppText>
      </View>
    </Pressable>
  );
}
