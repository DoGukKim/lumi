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
  status: 'pending' | 'streaming' | 'sent' | 'error' | 'interrupted';
  errorCode?: 'QUOTA_EXHAUSTED' | 'DAILY_LIMIT' | 'RATE_LIMIT' | 'SERVER_ERROR';
  feedback?: 'like' | 'dislike' | null;
  reported?: boolean;
  createdAt: number;
}

export interface ChatRoom {
  id: string;
  title: string;
  verseContext: VerseContext | null;
  messages: Message[];
  messageCount?: number;
  summary: string | null;
  lastSummarizedIndex: number;
  createdAt: number;
  updatedAt: number;
}

export interface FeedbackPayload {
  messageId: string;
  userQuery: string;
  aiResponse: string;
  voteType: 'LIKE' | 'DISLIKE';
  reasonTag?: string | null;
  feedbackDetail?: string | null;
}
