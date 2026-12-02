import { Ionicons } from '@expo/vector-icons';
import { Star } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { DISABLED_OPACITY, PRESSED_OPACITY, semantics, useSemanticColor } from '@/shared/config';
import { AppText } from '@/shared/ui/app-text';

import type { ProfileMenuIconName } from './profileMenuConfig';

const CHEVRON_ICON = 'chevron-forward';
const CHEVRON_SIZE = 14;
const MENU_ICON_SIZE = 22;

const ICON_MAP: Record<ProfileMenuIconName, keyof typeof Ionicons.glyphMap> = {
  theme: 'contrast-outline',
  notification: 'notifications-outline',
  widget: 'grid',
  'saved-verses': 'heart-outline',
  terms: 'document-text-outline',
  privacy: 'shield-checkmark-outline',
  'star-lucide': 'star', // 폴백 값 — Ionicons가 직접 사용하지는 않음
  'card-outline': 'card-outline',
};

interface MenuItemProps {
  label: string;
  icon: ProfileMenuIconName;
  onPress: () => void;
  showSeparator?: boolean;
}

export function MenuItem({ label, icon, onPress, showSeparator = true }: MenuItemProps) {
  const colors = useSemanticColor();

  const iconName = ICON_MAP[icon] || 'help-circle-outline';
  const resolvedIconName = icon === 'widget' ? 'apps-outline' : iconName;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.container, { opacity: pressed ? PRESSED_OPACITY : 1 }]}
    >
      <View style={styles.content}>
        <View style={styles.leftContent}>
          {icon === 'star-lucide' ? (
            <Star
              size={MENU_ICON_SIZE}
              color={colors.primary.main}
              style={styles.icon}
              strokeWidth={2}
            />
          ) : (
            <Ionicons
              name={resolvedIconName}
              size={MENU_ICON_SIZE}
              color={colors.primary.main}
              style={styles.icon}
            />
          )}
          <AppText typography="body1" colorToken="primary">
            {label}
          </AppText>
        </View>

        <Ionicons name={CHEVRON_ICON} size={CHEVRON_SIZE} color={colors.text.muted} />
      </View>

      {showSeparator && (
        <View style={[styles.separator, { backgroundColor: colors.text.disabled }]} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: semantics.spacing.md,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: semantics.spacing.md,
  },
  leftContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: semantics.spacing.sm,
  },
  icon: {
    marginRight: semantics.spacing.xs,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    opacity: DISABLED_OPACITY,
    marginLeft: 0,
  },
});
