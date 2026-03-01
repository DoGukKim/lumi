import { RotateCcw } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ERROR_GENERIC, ERROR_PARTIAL_INTERRUPTED, type Message } from '@/features/ai-chat';
import { AppText, useSemanticColor } from '@/shared';

import { InterruptedMessage } from './InterruptedMessage';
import { LoadingIndicator } from './LoadingIndicator';
import { MarkdownRenderer } from './MarkdownRenderer';
import { MessageActions } from './MessageActions';
import { ReportedMessage } from './ReportedMessage';

interface AssistantMessageProps {
  message: Message;
  isLastAssistant: boolean;
  onFeedback: (vote: 'like' | 'dislike') => void;
  onCopy: () => void;
  onRetry: () => void;
}

export const AssistantMessage = React.memo(function AssistantMessage({
  message,
  isLastAssistant,
  onFeedback,
  onCopy,
  onRetry,
}: AssistantMessageProps) {
  const colors = useSemanticColor();

  if (message.status === 'pending') {
    return (
      <View>
        <LoadingIndicator />
      </View>
    );
  }

  if (message.status === 'error') {
    const isApiError = !!message.errorCode;
    const hasPartialAiContent = !isApiError && message.content.length > 0;
    const showRetry =
      message.errorCode !== 'QUOTA_EXHAUSTED' && message.errorCode !== 'DAILY_LIMIT';

    return (
      <View>
        {hasPartialAiContent ? (
          <MarkdownRenderer content={message.content} />
        ) : (
          <AppText typography="body2" style={{ color: colors.feedback.error }}>
            {message.content || ERROR_GENERIC}
          </AppText>
        )}

        {hasPartialAiContent && (
          <AppText typography="label" colorToken="muted">
            {ERROR_PARTIAL_INTERRUPTED}
          </AppText>
        )}

        {showRetry && isLastAssistant && (
          <Pressable onPress={onRetry} hitSlop={8} style={styles.retryButton}>
            <RotateCcw size={14} color={colors.primary.main} />
            <AppText typography="label" style={{ color: colors.primary.main }}>
              재시도
            </AppText>
          </Pressable>
        )}
      </View>
    );
  }

  return (
    <View>
      {message.reported ? <ReportedMessage /> : <MarkdownRenderer content={message.content} />}

      {message.status === 'sent' && !message.reported && (
        <MessageActions message={message} onFeedback={onFeedback} onCopy={onCopy} />
      )}

      {message.status === 'interrupted' && (
        <InterruptedMessage onRetry={onRetry} isLatest={isLastAssistant} />
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
});
