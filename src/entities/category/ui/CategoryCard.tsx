import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AppText, Asset, frameShape, semantics, useHaptic, useSemanticColor } from '@/shared';

import type { Category } from '../model/types';

const PRESS_SCALE = 0.96;

interface CategoryCardProps {
  category: Category;
  isSelected: boolean;
  onPress: (category: Category) => void;
}

export function CategoryCard({ category, isSelected = false, onPress }: CategoryCardProps) {
  const triggerHaptic = useHaptic();
  const colors = useSemanticColor();
  const scale = useSharedValue(1);

  function handlePressIn() {
    triggerHaptic('light');
    scale.value = withTiming(PRESS_SCALE, { duration: 100 });
  }

  function handlePressOut() {
    scale.value = withTiming(1, { duration: 100 });
  }

  function handlePress() {
    onPress(category);
  }

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.cardWrapper, animatedStyle]}>
      <Pressable
        style={[
          styles.card,
          { backgroundColor: colors.bg.surface },
          isSelected && [{ borderColor: colors.primary.main }],
        ]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={`${category.name} 카테고리`}
        accessibilityState={{ selected: isSelected }}
      >
        <AppText
          typography="bodyBold"
          style={{ color: colors.text.primary }}
          allowFontScaling={false}
        >
          {category.name}
        </AppText>

        {isSelected && (
          <Asset.Icon
            name="checkmark"
            frameShape={frameShape.CircleXSmall}
            backgroundColor={colors.primary.main}
            color={colors.primary.onPrimary}
            style={styles.selectedBadge}
          />
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cardWrapper: {
    flex: 1,
  },
  card: {
    minHeight: 100,
    maxHeight: 100,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: semantics.radius['2xl'],
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedBadge: {
    position: 'absolute',
    top: 16,
    right: 14,
  },
});
