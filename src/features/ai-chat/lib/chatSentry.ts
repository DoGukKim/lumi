import * as Sentry from '@sentry/react-native';
import { Platform } from 'react-native';

import { DailyLimitError, QuotaExhaustedError, RateLimitError } from '../model';

type AIChatOperation = 'stream' | 'summary';

interface AIChatErrorContext {
  roomId?: string;
  messageCount?: number;
  hasVerseContext?: boolean;
  [key: string]: unknown;
}

function isExpectedChatError(error: unknown): boolean {
  return (
    error instanceof QuotaExhaustedError ||
    error instanceof DailyLimitError ||
    error instanceof RateLimitError
  );
}

function captureAIChatError(
  operation: AIChatOperation,
  error: unknown,
  extra?: AIChatErrorContext,
): void {
  if (isExpectedChatError(error)) {
    if (__DEV__) {
      console.log(`[AIChat:${operation}] Expected error (silenced)`, error);
    }
    return;
  }

  if (__DEV__) {
    console.error(`[AIChat:${operation}]`, error, extra);
    return;
  }

  Sentry.withScope((scope) => {
    scope.setTag('ai_chat.operation', operation);
    scope.setTag('platform', Platform.OS);

    if (error instanceof Error) {
      scope.setTag('ai_chat.error_type', error.name);
      scope.setContext('ai_chat', {
        operation,
        errorName: error.name,
        errorMessage: error.message,
        ...extra,
      });
      Sentry.captureException(error);
    } else {
      Sentry.captureMessage(`[AIChat:${operation}] Unknown error`, {
        level: 'error',
        extra: { rawError: error, ...extra },
      });
    }
  });
}

function addAIChatBreadcrumb(message: string, data?: Record<string, unknown>): void {
  if (__DEV__) {
    console.log(`[AIChat] ${message}`, data ?? '');
    return;
  }

  Sentry.addBreadcrumb({
    category: 'ai_chat',
    message,
    level: 'info',
    data,
  });
}

export { addAIChatBreadcrumb, captureAIChatError, isExpectedChatError };
