import { z } from 'zod';

export const VerseContextSchema = z.object({
  bookName: z.string(),
  chapter: z.number(),
  verse: z.number(),
  content: z.string(),
});
export type VerseContext = z.infer<typeof VerseContextSchema>;

export const MessageSchema = z.object({
  id: z.string(),
  role: z.enum(['user', 'assistant']),
  content: z.string(),
  createdAt: z.number(),
  status: z.enum(['pending', 'streaming', 'sent', 'error', 'interrupted']),
  feedback: z.enum(['like', 'dislike']).nullable().optional(),
  reported: z.boolean().optional(),
  errorCode: z.enum(['QUOTA_EXHAUSTED', 'DAILY_LIMIT', 'RATE_LIMIT', 'SERVER_ERROR']).optional(),
});
export type Message = z.infer<typeof MessageSchema>;

export const ChatRoomSchema = z.object({
  id: z.string(),
  title: z.string(),
  createdAt: z.number(),
  updatedAt: z.number(),
  summary: z.string().nullable(),
  lastSummarizedIndex: z.number(),
  messages: z.array(MessageSchema),
  verseContext: VerseContextSchema.nullable(),
  messageCount: z.number().optional(),
});
export type ChatRoom = z.infer<typeof ChatRoomSchema>;

export const FeedbackPayloadSchema = z.object({
  userQuery: z.string(),
  aiResponse: z.string(),
  voteType: z.enum(['LIKE', 'DISLIKE']),
  reasonTag: z.string().nullable().optional(),
  feedbackDetail: z.string().nullable().optional(),
  messageId: z.string(),
});
export type FeedbackPayload = z.infer<typeof FeedbackPayloadSchema>;
