import { router } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { type ChatRoom, useChatStore } from '@/features/ai-chat';
import {
  AppText,
  haptic,
  HIT_SLOP_MD,
  PRESS_SCALE,
  primitives,
  semantics,
  useSemanticColor,
} from '@/shared';

import { formatRelativeDate } from '../lib/formatRelativeDate';

const ORANGE_500 = primitives.color.orange[500];

interface ChatHistoryItemProps {
  room: ChatRoom;
}

export function ChatHistoryItem({ room }: ChatHistoryItemProps) {
  const colors = useSemanticColor();
  const setActiveRoom = useChatStore((s) => s.setActiveRoom);
  const deleteRoom = useChatStore((s) => s.deleteRoom);
  const scale = useSharedValue(1);

  const handlePress = useCallback(() => {
    setActiveRoom(room.id);
    router.back();
  }, [setActiveRoom, room.id]);

  const handleDelete = useCallback(() => {
    haptic('light');
    Alert.alert('대화를 삭제하시겠어요?', '대화 기록에서 삭제돼요.', [
      { text: '취소', style: 'cancel' },
      { text: '삭제', style: 'destructive', onPress: () => deleteRoom(room.id) },
    ]);
  }, [deleteRoom, room.id]);

  const handlePressIn = useCallback(() => {
    scale.value = withTiming(PRESS_SCALE, { duration: 100 });
  }, [scale]);

  const handlePressOut = useCallback(() => {
    scale.value = withTiming(1, { duration: 100 });
  }, [scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        style={[styles.card, { backgroundColor: colors.bg.surface, boxShadow: colors.shadow.card }]}
      >
        <View style={styles.topRow}>
          <AppText typography="bodyMedium" numberOfLines={2} style={styles.title}>
            {room.title || '새 대화'}
          </AppText>
          <Pressable onPress={handleDelete} hitSlop={HIT_SLOP_MD}>
            <Trash2 size={20} color={ORANGE_500} />
          </Pressable>
        </View>
        <AppText typography="captionMedium" colorToken="muted">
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
