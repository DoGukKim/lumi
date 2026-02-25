import { FlashList, FlashListRef } from '@shopify/flash-list';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  type Message,
  SCROLL_THRESHOLD,
  useChatStore,
  useCopyMessage,
  useFeedback,
} from '@/features/ai-chat';
import { AppText, IS_ANDROID, semantics, useScreenLayout } from '@/shared';

import { useChatActions } from '../model';
import { AssistantMessage } from './AssistantMessage';
import { ScrollToBottomButton } from './ScrollToBottomButton';
import { UserMessage } from './UserMessage';

export function ChatMessageList() {
  const { paddingTop } = useScreenLayout();
  const messages = useChatStore((s) => {
    const room = s.rooms.find((r) => r.id === s.activeRoomId);
    return room?.messages ?? [];
  });

  const { handleFeedback } = useFeedback();

  const { copyToClipboard } = useCopyMessage();
  const { handleRetry } = useChatActions();
  const listRef = useRef<FlashListRef<Message>>(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const contentOffsetRef = useRef(0);
  const contentSizeRef = useRef(0);
  const layoutHeightRef = useRef(0);

  const hasAssistantMessage = messages.some((m) => m.role === 'assistant' && m.status === 'sent');

  // Find the last interrupted message to determine which one shows retry
  const lastInterruptedIdx = messages.findLastIndex((m) => m.status === 'interrupted');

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
    },
    [],
  );

  const handleContentSizeChange = useCallback(() => {
    // Auto-scroll to bottom if user is near bottom
    const distanceFromBottom =
      contentSizeRef.current - layoutHeightRef.current - contentOffsetRef.current;
    if (distanceFromBottom < SCROLL_THRESHOLD) {
      scrollToBottom(!isInitialMount.current);
    }
  }, [scrollToBottom]);

  const findUserContentForRetry = useCallback(
    (assistantMsg: Message) => {
      const idx = messages.findIndex((m) => m.id === assistantMsg.id);
      const userMsg = messages
        .slice(0, idx)
        .reverse()
        .find((m) => m.role === 'user');
      return userMsg?.content ?? '';
    },
    [messages],
  );

  const handleDislike = useCallback((message: Message) => {
    router.push({ pathname: '/ai-chat-feedback', params: { messageId: message.id } });
  }, []);

  const renderItem = useCallback(
    ({ item, index }: { item: Message; index: number }) => {
      if (item.role === 'user') {
        return (
          <View style={styles.userMessageContainer}>
            <UserMessage message={item} />
          </View>
        );
      }

      return (
        <View style={styles.assistantMessageContainer}>
          <AssistantMessage
            message={item}
            isLatestInterrupted={index === lastInterruptedIdx}
            onFeedback={(vote) => {
              if (vote === 'dislike' && item.feedback !== 'dislike') {
                handleDislike(item);
                return;
              }
              handleFeedback(item, vote);
            }}
            onCopy={() => copyToClipboard(item.content)}
            onRetry={() => handleRetry(findUserContentForRetry(item), item.id)}
          />
        </View>
      );
    },
    [
      lastInterruptedIdx,
      handleFeedback,
      handleDislike,
      copyToClipboard,
      handleRetry,
      findUserContentForRetry,
    ],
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
        ListFooterComponent={
          hasAssistantMessage ? (
            <View style={styles.disclaimer}>
              <AppText typography="caption" colorToken="secondary">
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
    paddingHorizontal: 24,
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
});
