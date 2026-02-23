import { router } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { type ChatRoom, useChatStore } from '@/features/ai-chat';
import { AppText, haptic, semantics, useSemanticColor } from '@/shared';

import { formatRelativeDate } from '../lib/formatRelativeDate';

interface ChatHistoryItemProps {
  room: ChatRoom;
}

export function ChatHistoryItem({ room }: ChatHistoryItemProps) {
  const colors = useSemanticColor();
  const setActiveRoom = useChatStore((s) => s.setActiveRoom);
  const deleteRoom = useChatStore((s) => s.deleteRoom);

  const handlePress = useCallback(() => {
    setActiveRoom(room.id);
    router.back();
  }, [setActiveRoom, room.id]);

  const handleDelete = useCallback(() => {
    haptic('light');
    deleteRoom(room.id);
  }, [deleteRoom, room.id]);

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.container,
        { backgroundColor: colors.bg.surface },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.content}>
        <AppText typography="label" colorToken="primary" numberOfLines={1} style={styles.title}>
          {room.title || '새 대화'}
        </AppText>
        <AppText typography="caption" colorToken="muted">
          {formatRelativeDate(room.updatedAt)}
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
