export interface VerseContext {
  bookName: string;
  chapter: number;
  verse: number;
  content: string;
}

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

export interface FeedbackPayload {
  userQuery: string;
  aiResponse: string;
  voteType: 'LIKE' | 'DISLIKE';
  reasonTag?: string | null;
  feedbackDetail?: string | null;
  messageId: string;
}
