import { useNavigation } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { useChatQuota, useChatStore, useStreamChat } from '@/features/ai-chat';

export function useAiChatData() {
  const isHydrated = useChatStore((s) => s._isHydrated);
  const pendingVC = useChatStore((s) => s._pendingVerseContext);
  const activeRoomId = useChatStore((s) => s.activeRoomId);
  const createRoom = useChatStore((s) => s.createRoom);

  // Lazy hydration: chat rooms are loaded on first chat screen entry
  useEffect(() => {
    if (!isHydrated) {
      useChatStore.getState().hydrate();
    }
  }, [isHydrated]);

  // Room creation: only after hydration completes
  useEffect(() => {
    if (!isHydrated) return;

    if (pendingVC) {
      createRoom(pendingVC);
      useChatStore.getState().setPendingVerseContext(null);
    } else if (!activeRoomId) {
      createRoom();
    }
  }, [isHydrated, pendingVC, activeRoomId, createRoom]);

  useChatQuota();

  const { sendMessage, handleStop, handleRetry } = useStreamChat();

  const verseContext = useChatStore((s) => {
    const room = s.activeRoomId ? s.roomsMap[s.activeRoomId] : undefined;
    return room?.verseContext ?? null;
  });

  const hasMessages = useChatStore((s) => {
    const room = s.activeRoomId ? s.roomsMap[s.activeRoomId] : undefined;
    return (room?.messages.length ?? 0) > 0;
  });
  const roomTitle = useChatStore((s) => {
    const room = s.activeRoomId ? s.roomsMap[s.activeRoomId] : undefined;
    return room?.title ?? '';
  });

  const navigation = useNavigation();

  useEffect(() => {
    if (Platform.OS === 'ios') {
      navigation.setOptions({ headerTitle: roomTitle });
    }
  }, [navigation, roomTitle]);

  return { verseContext, hasMessages, sendMessage, handleStop, handleRetry };
}
