import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const likedVerses = sqliteTable('liked_verses', {
  id: integer('id').primaryKey(),
  content: text('content').notNull(),
  bookName: text('book_name').notNull(),
  chapter: integer('chapter').notNull(),
  verse: integer('verse').notNull(),
  bookId: integer('book_id').notNull(),
  createdAt: integer('created_at').notNull(),
});
