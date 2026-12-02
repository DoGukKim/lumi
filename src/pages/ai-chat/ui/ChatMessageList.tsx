import { FlashList, FlashListRef } from '@shopify/flash-list';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { type Message, useChatStore } from '@/entities/chat';
import { findPreviousUserMessage, useCopyMessage, useFeedback } from '@/features/chat-ai';
import { semantics } from '@/shared/config';
import { IS_ANDROID } from '@/shared/lib/device';
import { useScreenLayout } from '@/shared/lib/useScreenLayout';
import { AppText } from '@/shared/ui/app-text';

import { useChatActions } from '../model/ChatActionsContext';
import { LOAD_MORE_THRESHOLD, SCROLL_THRESHOLD } from '../model/constants';
import { AssistantMessage } from './AssistantMessage';
import { ScrollToBottomButton } from './ScrollToBottomButton';
import { UserMessage } from './UserMessage';

const EMPTY_MESSAGES: Message[] = [];

interface AssistantMessageItemProps {
  message: Message;
  isLastAssistant: boolean;
}

const AssistantMessageItem = React.memo(function AssistantMessageItem({
  message,
  isLastAssistant,
}: AssistantMessageItemProps) {
  const { handleFeedback } = useFeedback();
  const { copyToClipboard } = useCopyMessage();
  const { handleRetry } = useChatActions();

  const onFeedback = useCallback(
    (vote: 'like' | 'dislike') => {
      if (vote === 'dislike' && message.feedback !== 'dislike') {
        router.push({ pathname: '/ai-chat-feedback', params: { messageId: message.id } });
        return;
      }
      handleFeedback(message, vote);
    },
    [message, handleFeedback],
  );

  const onCopy = useCallback(() => {
    copyToClipboard(message.content);
  }, [message.content, copyToClipboard]);

  const onRetry = useCallback(() => {
    const currentMessages = useChatStore.getState().getActiveRoomMessages();
    const userMsg = findPreviousUserMessage(currentMessages, message.id);
    handleRetry(userMsg?.content ?? '', message.id);
  }, [message.id, handleRetry]);

  return (
    <View style={styles.assistantMessageContainer}>
      <AssistantMessage
        message={message}
        isLastAssistant={isLastAssistant}
        onFeedback={onFeedback}
        onCopy={onCopy}
        onRetry={onRetry}
      />
    </View>
  );
});

export function ChatMessageList() {
  const { paddingTop } = useScreenLayout();
  const messages = useChatStore((s) => {
    const room = s.activeRoomId ? s.roomsMap[s.activeRoomId] : undefined;
    return room?.messages ?? EMPTY_MESSAGES;
  });

  const isLoadingMore = useChatStore((s) => s.isLoadingMore);

  const listRef = useRef<FlashListRef<Message>>(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const contentOffsetRef = useRef(0);
  const contentSizeRef = useRef(0);
  const layoutHeightRef = useRef(0);
  const wasLoadingMoreRef = useRef(false);
  const isInitialScrollComplete = useRef(false);

  const hasAssistantMessage = messages.some((m) => m.role === 'assistant' && m.status === 'sent');

  const lastAssistantIdx = messages.findLastIndex((m) => m.role === 'assistant');

  const lastUserMessageId = messages.filter((m) => m.role === 'user').at(-1)?.id;
  const isInitialMount = useRef(true);

  useEffect(() => {
    if (!lastUserMessageId) return;
    const animated = !isInitialMount.current;
    listRef.current?.scrollToEnd({ animated });
    isInitialMount.current = false;
  }, [lastUserMessageId]);

  const scrollToBottom = useCallback(
    (animated = true) => {
      if (messages.length > 0) {
        listRef.current?.scrollToEnd({ animated });
      }
    },
    [messages.length],
  );

  const handleScroll = useCallback(
    (event: {
      nativeEvent: {
        contentOffset: { y: number };
        contentSize: { height: number };
        layoutMeasurement: { height: number };
      };
    }) => {
      const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
      contentOffsetRef.current = contentOffset.y;
      contentSizeRef.current = contentSize.height;
      layoutHeightRef.current = layoutMeasurement.height;

      const distanceFromBottom = contentSize.height - layoutMeasurement.height - contentOffset.y;
      setShowScrollButton(distanceFromBottom > SCROLL_THRESHOLD);

      // 상단 도달 시 이전 메시지 로드
      if (contentOffset.y < LOAD_MORE_THRESHOLD && !wasLoadingMoreRef.current) {
        const s = useChatStore.getState();
        const roomId = s.activeRoomId;
        if (roomId && s.hasMoreMessages[roomId] && !s.isLoadingMore) {
          wasLoadingMoreRef.current = true;
          s.loadMoreMessages(roomId);
        }
      }
    },
    [],
  );

  const handleContentSizeChange = useCallback(
    (_: number, newContentHeight: number) => {
      if (wasLoadingMoreRef.current) {
        wasLoadingMoreRef.current = false;
        const delta = newContentHeight - contentSizeRef.current;
        contentSizeRef.current = newContentHeight;
        if (delta > 0) {
          listRef.current?.scrollToOffset({
            offset: contentOffsetRef.current + delta,
            animated: false,
          });
        }
        return;
      }

      contentSizeRef.current = newContentHeight;
      const distanceFromBottom =
        newContentHeight - layoutHeightRef.current - contentOffsetRef.current;
      if (distanceFromBottom < SCROLL_THRESHOLD) {
        scrollToBottom(isInitialScrollComplete.current);
        isInitialScrollComplete.current = true;
      }
    },
    [scrollToBottom],
  );

  const renderItem = useCallback(
    ({ item, index }: { item: Message; index: number }) => {
      if (item.role === 'user') {
        return (
          <View style={styles.userMessageContainer}>
            <UserMessage message={item} />
          </View>
        );
      }

      return <AssistantMessageItem message={item} isLastAssistant={index === lastAssistantIdx} />;
    },
    [lastAssistantIdx],
  );

  return (
    <View style={styles.container}>
      <FlashList
        ref={listRef}
        data={messages}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        onScroll={handleScroll}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={handleContentSizeChange}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingTop: IS_ANDROID ? 10 : paddingTop }}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          isLoadingMore ? (
            <View style={styles.loadingMore}>
              <ActivityIndicator size="small" />
            </View>
          ) : null
        }
        ListFooterComponent={
          hasAssistantMessage ? (
            <View style={styles.disclaimer}>
              <AppText typography="caption1" colorToken="secondary">
                루미는 AI이며 답변에 실수가 있을 수 있습니다.
              </AppText>
            </View>
          ) : null
        }
      />

      <ScrollToBottomButton visible={showScrollButton} onPress={scrollToBottom} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: semantics.spacing.xl,
  },
  userMessageContainer: {
    marginBottom: semantics.spacing['md'],
  },
  assistantMessageContainer: {
    marginBottom: semantics.spacing['2xl'],
  },
  disclaimer: {
    alignItems: 'center',
    paddingBottom: semantics.spacing['sm'],
  },
  loadingMore: {
    alignItems: 'center',
    paddingVertical: semantics.spacing['md'],
  },
});
