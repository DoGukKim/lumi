import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { semantics } from '@/shared/config';
import { useSemanticColor } from '@/shared/hooks';
import { AppText } from '@/shared/ui';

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
  flame: 'flame',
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
      style={({ pressed }) => [styles.container, { opacity: pressed ? 0.6 : 1 }]}
    >
      <View style={styles.content}>
        <View style={styles.leftContent}>
          <Ionicons
            name={resolvedIconName}
            size={MENU_ICON_SIZE}
            color={colors.primary.main}
            style={styles.icon}
          />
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
    opacity: 0.3,
    marginLeft: 0,
  },
});
