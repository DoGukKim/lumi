import { z } from 'zod';

export class FreeQuotaExhaustedError extends Error {
  readonly code = 'FREE_QUOTA_EXHAUSTED' as const;

  constructor() {
    super('무료 사용 횟수를 모두 사용했습니다.');
    this.name = 'FreeQuotaExhaustedError';
  }
}

export class PremiumDailyLimitError extends Error {
  readonly code = 'PREMIUM_DAILY_LIMIT' as const;

  constructor(message?: string) {
    super(message ?? '오늘의 질문 횟수를 모두 사용했습니다. 내일 다시 이용해 주세요.');
    this.name = 'PremiumDailyLimitError';
  }
}

export class RateLimitError extends Error {
  readonly code = 'RATE_LIMIT' as const;

  constructor(message?: string) {
    super(message ?? '요청 한도를 초과했습니다. 잠시 후 다시 시도해주세요.');
    this.name = 'RateLimitError';
  }
}

export class ServerError extends Error {
  readonly code = 'SERVER_ERROR' as const;

  constructor(message?: string) {
    super(message ?? '서버에 일시적인 문제가 발생했습니다.');
    this.name = 'ServerError';
  }
}

export class NetworkError extends Error {
  readonly code = 'NETWORK_ERROR' as const;

  constructor(
    message?: string,
    public originalError?: unknown,
    /** true면 발생 시점에 기기 연결 상태 조회(expo-network)로 오프라인이 확인된 경우. 메시지 휴리스틱 분류는 false. */
    public confirmedOffline = false,
  ) {
    super(message ?? '네트워크 연결을 확인해 주세요.');
    this.name = 'NetworkError';
  }
}

export class StreamTimeoutError extends Error {
  readonly code = 'STREAM_TIMEOUT' as const;

  constructor() {
    super('응답 시간이 초과되었습니다. 다시 시도해 주세요.');
    this.name = 'StreamTimeoutError';
  }
}

export class DeviceVerificationError extends Error {
  readonly code = 'DEVICE_VERIFICATION_FAILED' as const;

  constructor(
    message?: string,
    public originalError?: unknown,
  ) {
    super(message ?? '기기 확인에 실패했어요. 다시 시도해 주세요.');
    this.name = 'DeviceVerificationError';
  }
}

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

// 요약 요청 스키마 — 스트리밍이 아닌 requestSummary 경로에서만 사용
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
