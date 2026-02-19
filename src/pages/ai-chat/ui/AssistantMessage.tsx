import { RotateCcw } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ERROR_GENERIC, type Message } from '@/features/ai-chat/model';
import { useSemanticColor } from '@/shared/hooks';
import { AppText } from '@/shared/ui/app-text';

import { InterruptedMessage } from './InterruptedMessage';
import { LoadingIndicator } from './LoadingIndicator';
import { MessageActions } from './MessageActions';

interface AssistantMessageProps {
  message: Message;
  isLatestInterrupted: boolean;
  onFeedback: (vote: 'like' | 'dislike') => void;
  onCopy: () => void;
  onRetry: () => void;
}

export function AssistantMessage({
  message,
  isLatestInterrupted,
  onFeedback,
  onCopy,
  onRetry,
}: AssistantMessageProps) {
  const colors = useSemanticColor();

  if (message.status === 'pending') {
    return (
      <View style={styles.container}>
        <LoadingIndicator startTime={message.createdAt} />
      </View>
    );
  }

  if (message.status === 'error') {
    return (
      <View style={styles.container}>
        <AppText typography="body2" style={{ color: colors.feedback.error }}>
          {message.content || ERROR_GENERIC}
        </AppText>
        <Pressable onPress={onRetry} hitSlop={8} style={styles.retryButton}>
          <RotateCcw size={14} color={colors.primary.main} />
          <AppText typography="caption" style={{ color: colors.primary.main }}>
            재시도
          </AppText>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppText typography="body2" colorToken="primary">
        {message.content}
      </AppText>

      {message.status === 'sent' && (
        <MessageActions message={message} onFeedback={onFeedback} onCopy={onCopy} />
      )}

      {message.status === 'interrupted' && (
        <InterruptedMessage onRetry={onRetry} isLatest={isLatestInterrupted} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'flex-start',
    maxWidth: '85%',
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginVertical: 4,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
    padding: 4,
  },
});
