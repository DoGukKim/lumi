import React from 'react';
import { StyleSheet, View } from 'react-native';

import { type Message } from '@/features/ai-chat';
import { AppText, primitives, semantics, useSemanticColor } from '@/shared';

interface UserMessageProps {
  message: Message;
}

export function UserMessage({ message }: UserMessageProps) {
  const colors = useSemanticColor();

  return (
    <View style={[styles.container, { backgroundColor: colors.primary.main }]}>
      <AppText typography="body2" style={styles.text}>
        {message.content}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'flex-end',
    maxWidth: '80%',
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginTop: 10,
    borderRadius: primitives.radius[16],
    borderBottomRightRadius: semantics.radius.xs,
  },
  text: {
    color: '#FFFFFF',
  },
});
