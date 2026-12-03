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
] as const;
export type MessageErrorCode = (typeof MESSAGE_ERROR_CODES)[number];

export const MESSAGE_FEEDBACKS = ['like', 'dislike'] as const;
export type MessageFeedback = (typeof MESSAGE_FEEDBACKS)[number];

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  status: MessageStatus;
  errorCode: MessageErrorCode | null;
  feedback: MessageFeedback | null;
  reported: boolean;
  createdAt: number;
  sortOrder: number;
}
