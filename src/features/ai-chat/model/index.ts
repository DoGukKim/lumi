// Re-export from entity for backward compatibility
export {
  APPROACHING_LIMIT_CHARS,
  type ChatRoom,
  type FeedbackPayload,
  INTERRUPTED_MESSAGE,
  LOAD_MORE_THRESHOLD,
  MAX_INPUT_CHARS,
  type Message,
  MESSAGES_PAGE_SIZE,
  SCROLL_THRESHOLD,
  useChatStore,
  type VerseContext,
} from '@/entities/chat';

// Feature-level exports
export {
  COPY_TOAST,
  EARLY_CHAT_ACTIONS,
  EARLY_CHAT_TITLE,
  ERROR_AUTH,
  ERROR_BACKGROUND_INTERRUPTED,
  ERROR_DAILY_LIMIT,
  ERROR_GENERIC,
  ERROR_NAVIGATION_INTERRUPTED,
  ERROR_NETWORK,
  ERROR_PARTIAL_INTERRUPTED,
  ERROR_QUOTA_EXHAUSTED,
  ERROR_RATE_LIMIT,
  ERROR_SERVER,
  ERROR_TIMEOUT,
  FEEDBACK_ERROR_TOAST,
  FEEDBACK_TOAST,
  LOADING_INTERVAL_MS,
  LOADING_MESSAGES,
  MAX_CONTEXT_MESSAGES,
  MIN_SEND_INTERVAL_MS,
  STREAM_INACTIVITY_TIMEOUT_MS,
  SUMMARY_INITIAL_THRESHOLD,
  SUMMARY_UPDATE_INTERVAL,
} from './constants';
export {
  type AskQuestionRequest,
  AskQuestionRequestSchema,
  type AskQuestionResponse,
  AskQuestionResponseSchema,
  DailyLimitError,
  FeedbackError,
  QuotaExhaustedError,
  RateLimitError,
  ServerError,
  SummaryError,
} from './types';
export { type ChatQuotaState, useChatQuotaStore } from './useChatQuotaStore';
