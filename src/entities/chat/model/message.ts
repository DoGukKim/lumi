export const MESSAGE_ROLES = ['user', 'assistant'] as const;
export type MessageRole = (typeof MESSAGE_ROLES)[number];

export const MESSAGE_STATUSES = ['pending', 'sent', 'error', 'interrupted'] as const;
export type MessageStatus = (typeof MESSAGE_STATUSES)[number];

export const FINAL_MESSAGE_STATUSES = [
  'sent',
  'error',
  'interrupted',
] as const satisfies readonly MessageStatus[];
export type FinalMessageStatus = (typeof FINAL_MESSAGE_STATUSES)[number];

export const MESSAGE_ERROR_CODES = [
  'DEVICE_VERIFICATION_FAILED',
  'FREE_QUOTA_EXHAUSTED',
  'PREMIUM_DAILY_LIMIT',
  'RATE_LIMIT',
  'SERVER_ERROR',
  'AUTH_ERROR',
  'STREAM_CONNECTION_ERROR',
  'STREAM_TIMEOUT',
  'STREAM_INCOMPLETE',
  'UNKNOWN',
] as const;
export type MessageErrorCode = (typeof MESSAGE_ERROR_CODES)[number];

export const MESSAGE_FEEDBACKS = ['like', 'dislike'] as const;
export type MessageFeedback = (typeof MESSAGE_FEEDBACKS)[number];

export interface Message {
  id: string;
  role: MessageRole;
  /** 화면에 보이는 내용. 에러로 끝난 어시스턴트 메시지는 실제로 받은 답변만 담는다(없으면 빈 문자열). */
  content: string;
  /** 사용자 메시지에서 화면 표시(content)와 달리 실제로 보낸 질문. content와 같으면 null. */
  prompt: string | null;
  status: MessageStatus;
  errorCode: MessageErrorCode | null;
  feedback: MessageFeedback | null;
  reported: boolean;
  createdAt: number;
  sortOrder: number;
}
