import { useHeaderHeight } from '@react-navigation/elements';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import React, { useEffect, useMemo } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useChatQuota, useChatStore, useStreamChat, type VerseContext } from '@/features/ai-chat';
import { useScreenLayout, useSemanticColor } from '@/shared';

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
  const { paddingTop } = useScreenLayout({ headerOffset: 0 });
  const insets = useSafeAreaInsets();
  const colors = useSemanticColor();
  const quota = useChatQuota();
  const { sendMessage, handleStop, handleRetry, isStreaming } = useStreamChat({
    onQuotaExhausted: quota.navigateToPaywall,
    onMessageSent: quota.decrementRemaining,
  });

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

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.bg.base }]}
      behavior="padding"
      keyboardVerticalOffset={Platform.OS === 'ios' ? headerHeight : 0}
    >
      <AiChatHeader title={roomTitle} />
      {!hasMessages ? (
        <EarlyChatroom
          verseContext={verseContext}
          onActionPress={sendMessage}
          remaining={quota.remaining}
          limit={quota.limit}
          isPremium={quota.isPremium}
        />
      ) : (
        <ChatMessageList paddingTop={paddingTop} onRetry={handleRetry} />
      )}
      <ChatInputBar
        onSend={sendMessage}
        onStop={handleStop}
        isStreaming={isStreaming}
        paddingBottom={insets.bottom}
        isQuotaExhausted={quota.isExhausted}
        onPaywallPress={quota.navigateToPaywall}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
