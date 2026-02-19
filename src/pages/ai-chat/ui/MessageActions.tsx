import { Copy, ThumbsDown, ThumbsUp } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { type Message } from '@/features/ai-chat/model';
import { useHaptic, useSemanticColor } from '@/shared/hooks';

interface MessageActionsProps {
  message: Message;
  onFeedback: (vote: 'like' | 'dislike') => void;
  onCopy: () => void;
}

export function MessageActions({ message, onFeedback, onCopy }: MessageActionsProps) {
  const colors = useSemanticColor();
  const haptic = useHaptic();
  const mutedColor = colors.text.muted;
  const activeColor = colors.primary.main;

  const handlePress = (action: () => void) => {
    haptic('light');
    action();
  };

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => handlePress(() => onFeedback('like'))}
        hitSlop={8}
        style={styles.button}
      >
        <ThumbsUp size={16} color={message.feedback === 'like' ? activeColor : mutedColor} />
      </Pressable>
      <Pressable
        onPress={() => handlePress(() => onFeedback('dislike'))}
        hitSlop={8}
        style={styles.button}
      >
        <ThumbsDown size={16} color={message.feedback === 'dislike' ? activeColor : mutedColor} />
      </Pressable>
      <Pressable onPress={() => handlePress(onCopy)} hitSlop={8} style={styles.button}>
        <Copy size={16} color={mutedColor} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 8,
  },
  button: {
    padding: 4,
  },
});
