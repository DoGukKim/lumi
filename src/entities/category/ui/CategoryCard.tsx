import { Ionicons } from '@expo/vector-icons';
import React, { memo, useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { AppText, useSemanticColor } from '@/shared';

import type { Category } from '../model/types';

/** 카테고리 카드 통일 radius 값 */
const CARD_BORDER_RADIUS = 16;

/** 터치 시 스케일 애니메이션 값 */
const PRESS_SCALE = 0.96;

/** slug 기반 기본 아이콘 매핑 */
const CATEGORY_ICON_MAP: Record<string, string> = {
  comfort: '💝',
  gratitude: '🙏',
  love: '❤️',
  peace: '🕊️',
  hope: '✨',
  faith: '🌟',
  wisdom: '📖',
  strength: '💪',
  joy: '😊',
  blessing: '🙌',
};

interface CategoryCardProps {
  /** 카테고리 데이터 */
  category: Category;
  /** 선택 여부 */
  isSelected?: boolean;
  /** 카드 클릭 핸들러 */
  onPress?: (category: Category) => void;
}

/**
 * 벤토 그리드 스타일의 카테고리 카드 컴포넌트
 * 터치 시 스케일 애니메이션으로 피드백 제공
 */
export const CategoryCard = memo(function CategoryCard({
  category,
  isSelected = false,
  onPress,
}: CategoryCardProps) {
  const colors = useSemanticColor();
  const scale = useSharedValue(1);

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(PRESS_SCALE, {
      damping: 15,
      stiffness: 300,
    });
  }, [scale]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, {
      damping: 15,
      stiffness: 300,
    });
  }, [scale]);

  const handlePress = useCallback(() => {
    onPress?.(category);
  }, [onPress, category]);

  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  // 아이콘 결정: category.icon이 있으면 사용, 없으면 slug 기반 매핑
  const displayIcon = category.icon ?? CATEGORY_ICON_MAP[category.slug] ?? '📌';

  return (
    <Animated.View style={[styles.cardWrapper, animatedCardStyle]}>
      <TouchableOpacity
        style={[
          styles.card,
          { backgroundColor: colors.bg.surface },
          isSelected && [styles.cardSelected, { borderColor: colors.primary.main }],
        ]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        activeOpacity={1}
        accessibilityRole="button"
        accessibilityLabel={`${category.name} 카테고리`}
        accessibilityState={{ selected: isSelected }}
      >
        {/* 카테고리 이름 (좌상단) */}
        <AppText
          typography="label"
          style={[styles.categoryName, { color: colors.text.primary }]}
          numberOfLines={2}
        >
          {category.name}
        </AppText>

        {/* 선택 표시 아이콘 (우상단) */}
        {isSelected && (
          <View style={[styles.selectedBadge, { backgroundColor: colors.primary.main }]}>
            <Ionicons name="checkmark" size={14} color={colors.primary.onPrimary} />
          </View>
        )}

        {/* 카테고리 아이콘 (우하단) */}
        <View style={styles.iconContainer}>
          <AppText style={styles.categoryIcon}>{displayIcon}</AppText>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  cardWrapper: {
    flex: 1,
  },
  card: {
    flex: 1,
    minHeight: 100,
    padding: 14,
    borderRadius: CARD_BORDER_RADIUS,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  cardSelected: {
    borderWidth: 2,
  },
  categoryName: {
    fontWeight: '600',
  },
  selectedBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    position: 'absolute',
    bottom: 12,
    right: 14,
  },
  categoryIcon: {
    fontSize: 28,
  },
});
