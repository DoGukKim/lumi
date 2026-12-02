import React, { useState } from 'react';
import { StyleSheet, TextLayoutEvent, View } from 'react-native';

import { type Message } from '@/entities/chat';
import { semantics, useSemanticColor } from '@/shared/config';
import { AppText } from '@/shared/ui/app-text';

interface UserMessageProps {
  message: Message;
}

export function UserMessage({ message }: UserMessageProps) {
  const colors = useSemanticColor();
  const [isSingleLine, setIsSingleLine] = useState(true);

  const handleTextLayout = (e: TextLayoutEvent) => {
    setIsSingleLine(e.nativeEvent.lines.length <= 1);
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.primary.main,
          borderRadius: isSingleLine ? semantics.radius.round : semantics.radius.lg,
          borderTopRightRadius: isSingleLine ? semantics.radius.round : semantics.radius.lg,
        },
      ]}
    >
      <AppText
        typography="body1"
        style={[styles.messageText, { color: colors.primary.onPrimary }]}
        lineBreakStrategyIOS="hangul-word"
        onTextLayout={handleTextLayout}
      >
        {message.content}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'flex-end',
    maxWidth: '86%',
    paddingHorizontal: semantics.spacing.md,
    paddingVertical: 10,
  },
  messageText: {
    lineHeight: 20,
  },
});
