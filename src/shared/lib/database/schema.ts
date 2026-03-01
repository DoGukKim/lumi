import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const chatRooms = sqliteTable('chat_rooms', {
  id: text('id').primaryKey(),
  title: text('title').notNull().default(''),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
  summary: text('summary'),
  lastSummarizedIndex: integer('last_summarized_index').notNull().default(0),
  verseContextJson: text('verse_context_json'),
  messageCount: integer('message_count').notNull().default(0),
});

export const likedVerses = sqliteTable('liked_verses', {
  id: integer('id').primaryKey(),
  content: text('content').notNull(),
  bookName: text('book_name').notNull(),
  chapter: integer('chapter').notNull(),
  verse: integer('verse').notNull(),
  bookId: integer('book_id').notNull(),
  createdAt: integer('created_at').notNull(),
});

export const chatMessages = sqliteTable('chat_messages', {
  id: text('id').primaryKey(),
  roomId: text('room_id')
    .notNull()
    .references(() => chatRooms.id, { onDelete: 'cascade' }),
  role: text('role').notNull(),
  content: text('content').notNull().default(''),
  createdAt: integer('created_at').notNull(),
  status: text('status').notNull().default('pending'),
  feedback: text('feedback'),
  reported: integer('reported').notNull().default(0),
  errorCode: text('error_code'),
  sortOrder: integer('sort_order').notNull().default(0),
});
