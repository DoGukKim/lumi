import { FlashList, FlashListRef } from '@shopify/flash-list';
import React, { useCallback, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useCopyMessage, useFeedback } from '@/features/ai-chat/lib';
import { type Message, SCROLL_THRESHOLD, useChatStore } from '@/features/ai-chat/model';

import { AssistantMessage } from './AssistantMessage';
import { ScrollToBottomButton } from './ScrollToBottomButton';
import { UserBubble } from './UserBubble';

interface ChatMessageListProps {
  paddingTop?: number;
  onRetry: (userContent: string, failedMsgId: string) => void;
}

export function ChatMessageList({ paddingTop, onRetry }: ChatMessageListProps) {
  const messages = useChatStore((s) => {
    const room = s.rooms.find((r) => r.id === s.activeRoomId);
    return room?.messages ?? [];
  });
  const { handleFeedback } = useFeedback();
  const { copyToClipboard } = useCopyMessage();
  const listRef = useRef<FlashListRef<Message>>(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const contentOffsetRef = useRef(0);
  const contentSizeRef = useRef(0);
  const layoutHeightRef = useRef(0);

  // Find the last interrupted message to determine which one shows retry
  const lastInterruptedIdx = messages.findLastIndex((m) => m.status === 'interrupted');

  const scrollToBottom = useCallback(() => {
    if (messages.length > 0) {
      listRef.current?.scrollToEnd({ animated: true });
    }
  }, [messages.length]);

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
      scrollToBottom();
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

  const renderItem = useCallback(
    ({ item, index }: { item: Message; index: number }) => {
      if (item.role === 'user') {
        return <UserBubble message={item} />;
      }

      return (
        <AssistantMessage
          message={item}
          isLatestInterrupted={index === lastInterruptedIdx}
          onFeedback={(vote) => handleFeedback(item, vote)}
          onCopy={() => copyToClipboard(item.content)}
          onRetry={() => onRetry(findUserContentForRetry(item), item.id)}
        />
      );
    },
    [lastInterruptedIdx, handleFeedback, copyToClipboard, onRetry, findUserContentForRetry],
  );

  return (
    <View style={styles.container}>
      <FlashList
        ref={listRef}
        data={messages}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        onScroll={handleScroll}
        onContentSizeChange={handleContentSizeChange}
        scrollEventThrottle={16}
        contentContainerStyle={[styles.contentContainer, { paddingTop }]}
      />
      <ScrollToBottomButton visible={showScrollButton} onPress={scrollToBottom} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingVertical: 16,
  },
});
