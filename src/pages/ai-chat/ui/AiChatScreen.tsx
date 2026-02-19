import { useHeaderHeight } from '@react-navigation/elements';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import React, { useCallback, useEffect, useMemo } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCopyMessage, useFeedback, useStreamChat } from '@/features/ai-chat/lib';
import { type Message, useChatStore, type VerseContext } from '@/features/ai-chat/model';
import { useScreenPadding, useSemanticColor } from '@/shared';

import { AiChatHeader } from './AiChatHeader';
import { ChatInputBar } from './ChatInputBar';
import { ChatMessageList } from './ChatMessageList';
import { EarlyChatroom } from './EarlyChatroom';

export function AiChatScreen() {
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation();
  const params = useLocalSearchParams<{
    bookName?: string;
    chapter?: string;
    verse?: string;
    content?: string;
  }>();
  const { paddingTop } = useScreenPadding({ headerOffset: 0, topFallback: 70 });
  const insets = useSafeAreaInsets();
  const colors = useSemanticColor();
  const { sendMessage, handleStop, handleRetry, isStreaming } = useStreamChat();

  const verseContext = useMemo<VerseContext | null>(() => {
    if (!params.bookName || !params.chapter || !params.verse || !params.content) return null;
    return {
      bookName: params.bookName,
      chapter: Number(params.chapter),
      verse: Number(params.verse),
      content: params.content,
    };
  }, [params.bookName, params.chapter, params.verse, params.content]);
  const { handleFeedback } = useFeedback();
  const { copyToClipboard } = useCopyMessage();

  const messages = useChatStore((s) => {
    const room = s.rooms.find((r) => r.id === s.activeRoomId);
    return room?.messages;
  });
  const roomTitle = useChatStore((s) => {
    const room = s.rooms.find((r) => r.id === s.activeRoomId);
    return room?.title ?? '';
  });
  const activeRoomId = useChatStore((s) => s.activeRoomId);
  const createRoom = useChatStore((s) => s.createRoom);

  useEffect(() => {
    if (!activeRoomId) {
      createRoom();
    }
  }, [activeRoomId, createRoom]);

  useEffect(() => {
    navigation.setOptions({ headerTitle: roomTitle });
  }, [navigation, roomTitle]);

  const onFeedback = useCallback(
    (message: Message, vote: 'like' | 'dislike') => {
      handleFeedback(message, vote);
    },
    [handleFeedback],
  );

  const onCopy = useCallback(
    (content: string) => {
      copyToClipboard(content);
    },
    [copyToClipboard],
  );

  const onRetry = useCallback(
    (userContent: string, failedMsgId: string) => {
      handleRetry(userContent, failedMsgId);
    },
    [handleRetry],
  );

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.bg.base }]}
      behavior="padding"
      keyboardVerticalOffset={Platform.OS === 'ios' ? headerHeight : 0}
    >
      <AiChatHeader title={roomTitle} />
      {!messages || messages.length === 0 ? (
        <EarlyChatroom verseContext={verseContext} onActionPress={sendMessage} />
      ) : (
        <ChatMessageList
          messages={messages}
          paddingTop={paddingTop}
          onFeedback={onFeedback}
          onCopy={onCopy}
          onRetry={onRetry}
        />
      )}
      <ChatInputBar
        onSend={sendMessage}
        onStop={handleStop}
        isStreaming={isStreaming}
        paddingBottom={insets.bottom}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
