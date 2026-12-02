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

export class StreamConnectionError extends Error {
  readonly code = 'STREAM_CONNECTION_ERROR' as const;

  constructor(
    message?: string,
    public originalError?: unknown,
    /** true면 발생 시점에 기기 연결 상태 조회(expo-network)로 오프라인이 확인된 경우. 메시지 휴리스틱 분류는 false. */
    public confirmedOffline = false,
  ) {
    super(message ?? '네트워크 연결을 확인해 주세요.');
    this.name = 'StreamConnectionError';
  }
}

export class StreamTimeoutError extends Error {
  readonly code = 'STREAM_TIMEOUT' as const;

  constructor() {
    super('응답 시간이 초과되었습니다. 다시 시도해 주세요.');
    this.name = 'StreamTimeoutError';
  }
}

// useStreamChat에서 Message.errorCode로 매핑하지 말 것 — errorCode가 있으면 AssistantMessage가 부분 답변을 에러 문구로 표시한다
export class StreamIncompleteError extends Error {
  readonly code = 'STREAM_INCOMPLETE' as const;

  constructor() {
    super('응답이 완료되기 전에 스트림이 종료되었습니다.');
    this.name = 'StreamIncompleteError';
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

/** 사용량 한도·확인된 오프라인처럼 앱 결함이 아닌 예상된 에러인지 판별한다 (에러 로그 제외 대상) */
export function isExpectedChatError(error: unknown): boolean {
  return (
    error instanceof FreeQuotaExhaustedError ||
    error instanceof PremiumDailyLimitError ||
    error instanceof RateLimitError ||
    // 휴리스틱으로만 분류된 StreamConnectionError(confirmedOffline=false)는 오분류 가능성이 있어 계속 로깅한다
    (error instanceof StreamConnectionError && error.confirmedOffline)
  );
}
