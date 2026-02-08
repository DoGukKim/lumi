import type { LucideIcon } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AppText, Asset, frameShape, semantics, useSemanticColor } from '@/shared';

const PRESS_SCALE = 0.96;
const ICON_SIZE = 22;

interface CategoryCardProps {
  name: string;
  description?: string;
  isSelected: boolean;
  onPress: () => void;
  icon?: LucideIcon;
}

export function CategoryCard({
  name,
  description,
  isSelected,
  onPress,
  icon: Icon,
}: CategoryCardProps) {
  const colors = useSemanticColor();
  const scale = useSharedValue(1);

  function handlePressIn() {
    scale.value = withTiming(PRESS_SCALE, { duration: 100 });
  }

  function handlePressOut() {
    scale.value = withTiming(1, { duration: 100 });
  }

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <Pressable
        style={[
          styles.card,
          {
            backgroundColor: colors.bg.surface,
            borderWidth: isSelected ? 2 : 0,
            borderColor: isSelected ? colors.primary.main : 'transparent',
          },
        ]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${name} 카테고리`}
        accessibilityState={{ selected: isSelected }}
      >
        <AppText
          typography="bodyBold"
          style={{ color: colors.text.primary }}
          allowFontScaling={false}
        >
          {name}
        </AppText>

        {description && (
          <AppText
            typography="caption"
            style={{ color: colors.text.secondary }}
            allowFontScaling={false}
          >
            {description}
          </AppText>
        )}

        {isSelected && (
          <Asset.Icon
            name="checkmark"
            frameShape={frameShape.CircleXSmall}
            backgroundColor={colors.primary.main}
            color={colors.primary.onPrimary}
            style={styles.selectedBadge}
          />
        )}

        {Icon && (
          <View style={styles.iconContainer}>
            <Icon size={ICON_SIZE} color={colors.primary.main} strokeWidth={2} />
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  card: {
    minHeight: 100,
    maxHeight: 100,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: semantics.radius['xl'],
    boxShadow: '0 1px 1px rgba(0, 0, 0, 0.01)',
  },
  selectedBadge: {
    position: 'absolute',
    top: 14,
    right: 14,
  },
  iconContainer: {
    position: 'absolute',
    bottom: 12,
    right: 14,
  },
});
