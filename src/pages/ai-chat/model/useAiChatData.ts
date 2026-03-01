import { useNavigation } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { useChatQuota, useChatStore, useStreamChat } from '@/features/ai-chat';

export function useAiChatData() {
  // Lazy hydration: chat rooms are loaded on first chat screen entry
  useChatStore.getState().hydrate();

  useChatQuota();

  const { sendMessage, handleStop, handleRetry } = useStreamChat();

  const verseContext = useChatStore((s) => {
    const room = s.rooms.find((r) => r.id === s.activeRoomId);
    return room?.verseContext ?? null;
  });

  const hasMessages = useChatStore((s) => {
    const room = s.rooms.find((r) => r.id === s.activeRoomId);
    return (room?.messages.length ?? 0) > 0;
  });
  const activeRoomId = useChatStore((s) => s.activeRoomId);
  const createRoom = useChatStore((s) => s.createRoom);
  const roomTitle = useChatStore((s) => {
    const room = s.rooms.find((r) => r.id === s.activeRoomId);
    return room?.title ?? '';
  });

  const navigation = useNavigation();

  useEffect(() => {
    if (!activeRoomId) {
      createRoom();
    }
  }, [activeRoomId, createRoom]);

  useEffect(() => {
    if (Platform.OS === 'ios') {
      navigation.setOptions({ headerTitle: roomTitle });
    }
  }, [navigation, roomTitle]);

  return { verseContext, hasMessages, sendMessage, handleStop, handleRetry };
}
