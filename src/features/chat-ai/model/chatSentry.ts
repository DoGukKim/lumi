import { addSentryBreadcrumb, captureSentryError } from '@/shared/lib';

import { FreeQuotaExhaustedError, PremiumDailyLimitError, RateLimitError } from './types';

type AIChatOperation = 'stream' | 'summary';

interface AIChatErrorContext {
  roomId?: string;
  messageCount?: number;
  hasVerseContext?: boolean;
  [key: string]: unknown;
}

function isExpectedChatError(error: unknown): boolean {
  return (
    error instanceof FreeQuotaExhaustedError ||
    error instanceof PremiumDailyLimitError ||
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

  captureSentryError(error, { domain: 'ai_chat', operation, extra });
}

function addAIChatBreadcrumb(message: string, data?: Record<string, unknown>): void {
  addSentryBreadcrumb('ai_chat', message, data);
}

export { addAIChatBreadcrumb, captureAIChatError, isExpectedChatError };
