import { Ionicons } from '@expo/vector-icons';
import type { LucideIcon } from 'lucide-react-native';
import { Lock } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AppText, DISABLED_OPACITY, PRESS_SCALE, semantics, useSemanticColor } from '@/shared';
const ICON_SIZE = 24;

interface CategoryCardProps {
  name: string;
  description?: string;
  isSelected: boolean;
  isLocked?: boolean;
  onPress: () => void;
  icon?: LucideIcon;
}

export function CategoryCard({
  name,
  description,
  isSelected,
  isLocked,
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
            borderWidth: isSelected && !isLocked ? 2 : 0,
            borderColor: isSelected && !isLocked ? colors.primary.main : 'transparent',
          },
        ]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${name} 카테고리`}
        accessibilityState={{ selected: isSelected }}
      >
        <View style={styles.header}>
          <AppText
            typography="bodyBold"
            style={[{ color: colors.text.primary }, styles.title]}
            numberOfLines={1}
          >
            {name}
          </AppText>

          <View style={styles.checkPlaceholder} />
        </View>

        {isSelected && !isLocked && (
          <View style={[styles.selectedBadge, { backgroundColor: colors.primary.main }]}>
            <Ionicons name="checkmark" size={12} color={colors.primary.onPrimary} />
          </View>
        )}

        {isLocked && (
          <View style={[styles.selectedBadge, { top: 14.5 }]}>
            <Lock size={16} color={colors.text.disabled} strokeWidth={2.5} />
          </View>
        )}

        {description && (
          <View style={styles.footer}>
            <AppText
              typography="caption"
              style={[{ color: colors.text.secondary }, styles.description]}
              numberOfLines={1}
            >
              {description}
            </AppText>
            <View style={styles.iconPlaceholder} />
          </View>
        )}

        {Icon && (
          <View style={[styles.iconContainer, isLocked && { opacity: DISABLED_OPACITY }]}>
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
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: semantics.radius['xl'],
    boxShadow: semantics.shadow.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    flex: 1,
  },
  checkPlaceholder: {
    width: 10,
  },
  selectedBadge: {
    position: 'absolute',
    top: 13,
    right: 16,
    width: 18,
    height: 18,
    borderRadius: semantics.radius.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    position: 'absolute',
    bottom: 12,
    right: 14,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  description: {
    flex: 1,
  },
  iconPlaceholder: {
    width: 10,
  },
});
