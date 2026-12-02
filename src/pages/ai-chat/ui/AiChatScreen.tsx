import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { semantics, useSemanticColor } from '@/shared/config';
import { useScreenLayout } from '@/shared/lib/useScreenLayout';

import { type ChatActions, ChatActionsContext } from '../model/ChatActionsContext';
import { useAiChatData } from '../model/useAiChatData';
import { AiChatHeader } from './AiChatHeader';
import { ChatInputBar } from './ChatInputBar';
import { ChatMessageList } from './ChatMessageList';
import { EarlyChatroom } from './EarlyChatroom';

// worklet 클로저에 토큰 객체 전체가 캡처되지 않도록 값만 꺼내 둔다
const BOTTOM_BAR_PADDING_HORIZONTAL = semantics.spacing.xs;

export function AiChatScreen() {
  const colors = useSemanticColor();
  const { verseContext, hasMessages, sendMessage, handleStop, handleRetry } = useAiChatData();
  const { height } = useReanimatedKeyboardAnimation();
  const { paddingBottom } = useScreenLayout();

  const bottomBarStyle = useAnimatedStyle(() => {
    const isKeyboardVisible = height.value < 0;
    const padding = isKeyboardVisible ? -height.value - 24 : 0;

    return {
      paddingHorizontal: BOTTOM_BAR_PADDING_HORIZONTAL,
      paddingBottom: padding,
    };
  });

  const chatActions = useMemo<ChatActions>(
    () => ({ sendMessage, handleStop, handleRetry }),
    [sendMessage, handleStop, handleRetry],
  );

  return (
    <ChatActionsContext.Provider value={chatActions}>
      <View style={[styles.container, { backgroundColor: colors.bg.base, paddingBottom }]}>
        <AiChatHeader />

        <View style={styles.contentContainer}>
          {hasMessages ? (
            <ChatMessageList />
          ) : (
            <View style={styles.earlyChatroomContainer}>
              <EarlyChatroom verseContext={verseContext} />
            </View>
          )}
        </View>

        <Animated.View style={bottomBarStyle}>
          <ChatInputBar autoFocus={!hasMessages} />
        </Animated.View>
      </View>
    </ChatActionsContext.Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
  },
  earlyChatroomContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 22,
  },
});
