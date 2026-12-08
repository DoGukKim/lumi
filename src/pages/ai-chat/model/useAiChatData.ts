import { useNavigation } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { selectActiveRoomMessages, useChatStore } from '@/entities/chat';
import { alertIfLowStorage, useChatQuota, useStreamChat } from '@/features/chat-ai';

export function useAiChatData() {
  useChatQuota();

  const { sendMessage, handleStop, handleRetry } = useStreamChat();

  const verseContext = useChatStore((s) => {
    if (s.activeRoomId) {
      return s.roomsMap[s.activeRoomId]?.verseContext ?? null;
    }
    return s.stagedVerseContext;
  });

  const hasMessages = useChatStore((s) => selectActiveRoomMessages(s).length > 0);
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

  useEffect(() => {
    alertIfLowStorage();
  }, []);

  return { verseContext, hasMessages, sendMessage, handleStop, handleRetry };
}
