import { RotateCcw } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { type Message } from '@/entities/chat';
import { ERROR_GENERIC, ERROR_PARTIAL_INTERRUPTED, useStreamingStore } from '@/features/chat-ai';
import { HIT_SLOP_SM, semantics, useSemanticColor } from '@/shared/config';
import { AppText } from '@/shared/ui/app-text';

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
  const streamingContent = useStreamingStore((s) => s.streamingContent[message.id]);
  const displayContent = streamingContent ?? message.content;

  if (message.status === 'pending' && !streamingContent) {
    return (
      <View>
        <LoadingIndicator />
      </View>
    );
  }

  if (message.status === 'error') {
    const isApiError = !!message.errorCode;
    const hasPartialAiContent = !isApiError && displayContent.length > 0;
    const showRetry =
      message.errorCode !== 'FREE_QUOTA_EXHAUSTED' && message.errorCode !== 'PREMIUM_DAILY_LIMIT';

    return (
      <View>
        {hasPartialAiContent ? (
          <MarkdownRenderer content={displayContent} />
        ) : (
          <AppText typography="body2" style={{ color: colors.feedback.error }}>
            {displayContent || ERROR_GENERIC}
          </AppText>
        )}

        {hasPartialAiContent && (
          <AppText typography="label" colorToken="muted">
            {ERROR_PARTIAL_INTERRUPTED}
          </AppText>
        )}

        {showRetry && isLastAssistant && (
          <Pressable onPress={onRetry} hitSlop={HIT_SLOP_SM} style={styles.retryButton}>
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
      {message.reported ? <ReportedMessage /> : <MarkdownRenderer content={displayContent} />}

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
    gap: semantics.spacing['2xs'],
    marginTop: semantics.spacing['2xs'],
  },
});
