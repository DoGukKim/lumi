import { Copy, ThumbsDown, ThumbsUp } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { type Message } from '@/entities/chat';
import { HIT_SLOP_MD, semantics, useSemanticColor } from '@/shared/config';
import { generateHapticFeedback } from '@/shared/lib/device';

interface MessageActionsProps {
  message: Message;
  onFeedback: (vote: 'like' | 'dislike') => void;
  onCopy: () => void;
}

export function MessageActions({ message, onFeedback, onCopy }: MessageActionsProps) {
  const colors = useSemanticColor();
  const mutedColor = colors.text.primary;
  const activeColor = colors.primary.main;

  const handlePress = (action: () => void) => {
    generateHapticFeedback({ type: 'tap' });
    action();
  };

  return (
    <View style={styles.container}>
      <Pressable onPress={() => handlePress(() => onFeedback('like'))} hitSlop={HIT_SLOP_MD}>
        <ThumbsUp size={18} color={message.feedback === 'like' ? activeColor : mutedColor} />
      </Pressable>
      <Pressable onPress={() => handlePress(() => onFeedback('dislike'))} hitSlop={HIT_SLOP_MD}>
        <ThumbsDown size={18} color={message.feedback === 'dislike' ? activeColor : mutedColor} />
      </Pressable>
      <Pressable onPress={() => handlePress(onCopy)} hitSlop={HIT_SLOP_MD}>
        <Copy size={18} color={mutedColor} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: semantics.spacing.lg,
    marginTop: semantics.spacing['md'],
  },
});
