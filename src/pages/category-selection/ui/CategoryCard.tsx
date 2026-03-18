import { Ionicons } from '@expo/vector-icons';
import type { LucideIcon } from 'lucide-react-native';
import { Lock } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AppText, DISABLED_OPACITY, PRESS_SCALE, semantics, useSemanticColor } from '@/shared';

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
            boxShadow: colors.shadow.card,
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
            typography="titleSmall"
            style={[{ color: colors.text.primary, opacity: isLocked ? DISABLED_OPACITY : 1 }]}
            numberOfLines={1}
          >
            {name}
          </AppText>
        </View>

        {isSelected && !isLocked && (
          <View style={[styles.selectedBadge, { backgroundColor: colors.primary.main }]}>
            <Ionicons name="checkmark" size={14} color={colors.primary.onPrimary} />
          </View>
        )}

        {isLocked && (
          <View style={[styles.selectedBadge, { top: 14.5 }]}>
            <Lock size={18} color={colors.text.muted} strokeWidth={2.5} />
          </View>
        )}

        {description && (
          <View style={styles.footer}>
            <AppText
              typography="captionMedium"
              style={[{ color: colors.text.secondary }]}
              numberOfLines={1}
            >
              {description}
            </AppText>
            <View style={styles.iconPlaceholder} />
          </View>
        )}

        {Icon && (
          <View style={[styles.iconContainer, { opacity: isLocked ? DISABLED_OPACITY : 1 }]}>
            <Icon size={24} color={colors.primary.main} strokeWidth={2} />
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
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedBadge: {
    position: 'absolute',
    top: 13,
    right: 16,
    width: 20,
    height: 20,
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
  iconPlaceholder: {
    width: 10,
  },
});
