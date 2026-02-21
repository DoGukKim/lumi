import { Trash2 } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { semantics } from '@/shared/config';
import { haptic, useSemanticColor } from '@/shared/hooks';
import { AppText } from '@/shared/ui/app-text';

import { formatRelativeDate } from '../lib/formatRelativeDate';

interface ChatHistoryItemProps {
  title: string;
  updatedAt: number;
  onPress: () => void;
  onDelete: () => void;
}

export function ChatHistoryItem({ title, updatedAt, onPress, onDelete }: ChatHistoryItemProps) {
  const colors = useSemanticColor();

  const handleDelete = useCallback(() => {
    haptic('light');
    onDelete();
  }, [onDelete]);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        { backgroundColor: colors.bg.surface },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.content}>
        <AppText typography="label" colorToken="primary" numberOfLines={1} style={styles.title}>
          {title || '새 대화'}
        </AppText>
        <AppText typography="caption" colorToken="muted">
          {formatRelativeDate(updatedAt)}
        </AppText>
      </View>

      <Pressable onPress={handleDelete} hitSlop={10} style={styles.deleteButton}>
        <Trash2 size={18} color={colors.primary.main} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: semantics.radius.md,
  },
  pressed: {
    opacity: 0.7,
  },
  content: {
    flex: 1,
    gap: 4,
    marginRight: 12,
  },
  title: {
    flexShrink: 1,
  },
  deleteButton: {
    padding: 6,
  },
});
