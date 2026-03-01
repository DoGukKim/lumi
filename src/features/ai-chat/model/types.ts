import { z } from 'zod';

// --- Verse Context (for early chatroom) ---
export interface VerseContext {
  bookName: string;
  chapter: number;
  verse: number;
  content: string;
}

// --- Chat Message ---
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
  status: 'pending' | 'streaming' | 'sent' | 'error' | 'interrupted';
  feedback?: 'like' | 'dislike' | null;
  reported?: boolean;
  errorCode?: 'QUOTA_EXHAUSTED' | 'DAILY_LIMIT' | 'RATE_LIMIT' | 'SERVER_ERROR';
}

// --- Chat Room ---
export interface ChatRoom {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  summary: string | null;
  lastSummarizedIndex: number;
  messages: Message[];
  verseContext: VerseContext | null;
  messageCount?: number;
}

// --- Feedback ---
export interface FeedbackPayload {
  userQuery: string;
  aiResponse: string;
  voteType: 'LIKE' | 'DISLIKE';
  reasonTag?: string | null;
  feedbackDetail?: string | null;
  messageId: string;
}

// --- Quota Error ---
export class QuotaExhaustedError extends Error {
  code: string;
  usage: number;
  limit: number;

  constructor(usage: number, limit: number) {
    super('무료 사용 횟수를 모두 사용했습니다.');
    this.name = 'QuotaExhaustedError';
    this.code = 'QUOTA_EXHAUSTED';
    this.usage = usage;
    this.limit = limit;
  }
}

// --- Daily Limit Error ---
export class DailyLimitError extends Error {
  code: string;

  constructor(message?: string) {
    super(message ?? '오늘의 질문 횟수를 모두 사용했습니다. 내일 다시 이용해 주세요.');
    this.name = 'DailyLimitError';
    this.code = 'DAILY_LIMIT';
  }
}

// --- Rate Limit Error ---
export class RateLimitError extends Error {
  code: string;

  constructor(message?: string) {
    super(message ?? '요청 한도를 초과했습니다. 잠시 후 다시 시도해주세요.');
    this.name = 'RateLimitError';
    this.code = 'RATE_LIMIT';
  }
}

// --- Server Error ---
export class ServerError extends Error {
  code: string;

  constructor(message?: string) {
    super(message ?? '서버에 일시적인 문제가 발생했습니다.');
    this.name = 'ServerError';
    this.code = 'SERVER_ERROR';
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
