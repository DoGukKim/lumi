import React from 'react';
import { StyleSheet, View } from 'react-native';

import { type Message } from '@/features/ai-chat/model';
import { primitives, semantics } from '@/shared/config';
import { useSemanticColor } from '@/shared/hooks';
import { AppText } from '@/shared/ui/app-text';

interface UserBubbleProps {
  message: Message;
}

export function UserBubble({ message }: UserBubbleProps) {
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
    borderRadius: primitives.radius[18],
    borderBottomRightRadius: semantics.radius.xs,
    marginVertical: 4,
    marginHorizontal: 16,
  },
  text: {
    color: '#FFFFFF',
  },
});
