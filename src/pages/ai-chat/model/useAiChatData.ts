import { useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { Platform } from 'react-native';

import { useChatQuota, useChatStore, useStreamChat, type VerseContext } from '@/features/ai-chat';

export function useAiChatData() {
  const params = useLocalSearchParams<{
    bookName?: string;
    chapter?: string;
    verse?: string;
    content?: string;
  }>();

  useChatQuota();

  const { sendMessage, handleStop, handleRetry } = useStreamChat();

  const verseContext = useMemo<VerseContext | null>(() => {
    if (!params.bookName || !params.chapter || !params.verse || !params.content) return null;
    return {
      bookName: params.bookName,
      chapter: Number(params.chapter),
      verse: Number(params.verse),
      content: params.content,
    };
  }, [params.bookName, params.chapter, params.verse, params.content]);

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
