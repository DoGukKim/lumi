import { router } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { type ChatRoom, useChatStore } from '@/entities/chat';
import { HIT_SLOP_MD, semantics, useElevation, useSemanticColor } from '@/shared/config';
import { generateHapticFeedback } from '@/shared/lib/device';
import { usePressAnimation } from '@/shared/lib/usePressAnimation';
import { AppText } from '@/shared/ui/app-text';
import { confirmDelete } from '@/shared/ui/confirm-delete';

import { formatRelativeDate } from '../lib/formatRelativeDate';

interface ChatHistoryItemProps {
  room: ChatRoom;
}

export function ChatHistoryItem({ room }: ChatHistoryItemProps) {
  const colors = useSemanticColor();
  const elevation = useElevation();
  const setActiveRoom = useChatStore((s) => s.setActiveRoom);
  const deleteRoom = useChatStore((s) => s.deleteRoom);
  const { animatedStyle, handlePressIn, handlePressOut } = usePressAnimation();

  const handlePress = useCallback(() => {
    setActiveRoom(room.id);
    router.back();
  }, [setActiveRoom, room.id]);

  const handleDelete = useCallback(() => {
    generateHapticFeedback({ type: 'tap' });
    confirmDelete({
      title: '대화를 삭제하시겠어요?',
      message: '대화 기록에서 삭제돼요.',
      onConfirm: () => deleteRoom(room.id),
    });
  }, [deleteRoom, room.id]);

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        style={[styles.card, { backgroundColor: colors.bg.surface, boxShadow: elevation.card }]}
      >
        <View style={styles.topRow}>
          <AppText typography="body2" numberOfLines={2} style={styles.title}>
            {room.title || '새 대화'}
          </AppText>
          <Pressable onPress={handleDelete} hitSlop={HIT_SLOP_MD}>
            <Trash2 size={20} color={colors.primary.main} />
          </Pressable>
        </View>
        <AppText typography="caption1" colorToken="muted">
          {formatRelativeDate(room.updatedAt)}
        </AppText>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {},
  card: {
    borderRadius: semantics.radius.lg,
    paddingHorizontal: semantics.spacing.lg,
    paddingVertical: semantics.spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: semantics.spacing.sm,
  },
  title: {
    flex: 1,
    paddingRight: semantics.spacing.xs,
  },
});
