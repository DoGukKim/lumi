import { addSentryBreadcrumb, captureSentryError } from '@/shared/lib';

import {
  FreeQuotaExhaustedError,
  PremiumDailyLimitError,
  RateLimitError,
  StreamConnectionError,
} from '../api/errors';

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
    error instanceof RateLimitError ||
    // 기기 오프라인이 확인된 네트워크 에러는 앱 결함이 아니므로 제외.
    // 휴리스틱으로만 분류된 StreamConnectionError(confirmedOffline=false)는 오분류 가능성이 있어 계속 수집.
    (error instanceof StreamConnectionError && error.confirmedOffline)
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
