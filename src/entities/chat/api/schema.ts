import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import {
  MESSAGE_ERROR_CODES,
  MESSAGE_FEEDBACKS,
  MESSAGE_ROLES,
  MESSAGE_STATUSES,
} from '../model/message';

export const chatRooms = sqliteTable('chat_rooms', {
  id: text('id').primaryKey(),
  title: text('title').notNull().default(''),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
  summary: text('summary'),
  lastSummarizedSortOrder: integer('last_summarized_index').notNull().default(0),
  verseContextJson: text('verse_context_json'),
  totalMessageCount: integer('message_count').notNull().default(0),
  nextSortOrder: integer('next_sort_order').notNull().default(0),
});

export const chatMessages = sqliteTable('chat_messages', {
  id: text('id').primaryKey(),
  roomId: text('room_id')
    .notNull()
    .references(() => chatRooms.id, { onDelete: 'cascade' }),
  role: text('role', { enum: MESSAGE_ROLES }).notNull(),
  content: text('content').notNull().default(''),
  prompt: text('prompt'),
  createdAt: integer('created_at').notNull(),
  status: text('status', { enum: MESSAGE_STATUSES }).notNull().default('pending'),
  feedback: text('feedback', { enum: MESSAGE_FEEDBACKS }),
  reported: integer('reported').notNull().default(0),
  errorCode: text('error_code', { enum: MESSAGE_ERROR_CODES }),
  sortOrder: integer('sort_order').notNull().default(0),
});
