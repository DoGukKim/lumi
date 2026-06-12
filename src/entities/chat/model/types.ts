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
  errorCode?:
    | 'DEVICE_VERIFICATION_FAILED'
    | 'FREE_QUOTA_EXHAUSTED'
    | 'PREMIUM_DAILY_LIMIT'
    | 'RATE_LIMIT'
    | 'SERVER_ERROR';
  feedback?: 'like' | 'dislike' | null;
  reported?: boolean;
  createdAt: number;
  sortOrder: number;
}

export interface ChatRoom {
  id: string;
  title: string;
  verseContext: VerseContext | null;
  messages: Message[];
  totalMessageCount: number;
  summary: string | null;
  lastSummarizedSortOrder: number;
  createdAt: number;
  updatedAt: number;
}
