import { z } from 'zod';

// --- Quota Error ---
export class QuotaExhaustedError extends Error {
  readonly code = 'QUOTA_EXHAUSTED' as const;

  constructor(
    public usage: number,
    public limit: number,
  ) {
    super('무료 사용 횟수를 모두 사용했습니다.');
    this.name = 'QuotaExhaustedError';
  }
}

// --- Daily Limit Error ---
export class DailyLimitError extends Error {
  readonly code = 'DAILY_LIMIT' as const;

  constructor(message?: string) {
    super(message ?? '오늘의 질문 횟수를 모두 사용했습니다. 내일 다시 이용해 주세요.');
    this.name = 'DailyLimitError';
  }
}

// --- Rate Limit Error ---
export class RateLimitError extends Error {
  readonly code = 'RATE_LIMIT' as const;

  constructor(message?: string) {
    super(message ?? '요청 한도를 초과했습니다. 잠시 후 다시 시도해주세요.');
    this.name = 'RateLimitError';
  }
}

// --- Server Error ---
export class ServerError extends Error {
  readonly code = 'SERVER_ERROR' as const;

  constructor(message?: string) {
    super(message ?? '서버에 일시적인 문제가 발생했습니다.');
    this.name = 'ServerError';
  }
}

// --- Feedback Error ---
export class FeedbackError extends Error {
  readonly code = 'FEEDBACK_ERROR' as const;

  constructor(
    message?: string,
    public originalError?: unknown,
  ) {
    super(message ?? '피드백 처리에 실패했습니다.');
    this.name = 'FeedbackError';
  }
}

// --- Summary Error ---
export class SummaryError extends Error {
  readonly code = 'SUMMARY_ERROR' as const;

  constructor(
    message?: string,
    public originalError?: unknown,
  ) {
    super(message ?? '요약 요청에 실패했습니다.');
    this.name = 'SummaryError';
  }
}

// --- Summary Request (non-streaming, kept for requestSummary) ---
export const AskQuestionRequestSchema = z.object({
  question: z
    .string()
    .min(1, '질문을 입력해주세요.')
    .max(1000, '질문은 1000자 이내로 입력해주세요.'),
  verseContext: z.string().optional(),
});
export type AskQuestionRequest = z.infer<typeof AskQuestionRequestSchema>;

export const AskQuestionResponseSchema = z.object({
  answer: z.string(),
});
export type AskQuestionResponse = z.infer<typeof AskQuestionResponseSchema>;

export interface FeedbackPayload {
  messageId: string;
  userQuery: string;
  aiResponse: string;
  voteType: 'LIKE' | 'DISLIKE';
  reasonTag?: string | null;
  feedbackDetail?: string | null;
}
