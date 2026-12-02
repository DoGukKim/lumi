import { useNavigation } from 'expo-router';
import { useEffect } from 'react';
import { Alert, Platform } from 'react-native';

import { useChatStore } from '@/entities/chat';
import { useChatQuota, useStreamChat } from '@/features/chat-ai';
import { checkLowStorage } from '@/shared/lib/device';

export function useAiChatData() {
  useChatQuota();

  const { sendMessage, handleStop, handleRetry } = useStreamChat();

  const verseContext = useChatStore((s) => {
    if (s.activeRoomId) {
      return s.roomsMap[s.activeRoomId]?.verseContext ?? null;
    }
    return s.stagedVerseContext;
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

  useEffect(() => {
    if (checkLowStorage()) {
      Alert.alert(
        '저장 공간 부족',
        '기기의 저장 공간이 부족합니다. 대화 내용이 저장되지 않을 수 있습니다.',
        [{ text: '확인' }],
      );
    }
  }, []);

  return { verseContext, hasMessages, sendMessage, handleStop, handleRetry };
}
