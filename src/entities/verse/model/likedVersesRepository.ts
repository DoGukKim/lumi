import { eq } from 'drizzle-orm';

import { db, likedVerses } from '@/shared';

import type { CategoryVerse } from './types';

export function getAllLikedVerses(): CategoryVerse[] {
  const rows = db.select().from(likedVerses).orderBy(likedVerses.createdAt).all();

  return rows.map((r) => ({
    id: r.id,
    content: r.content,
    book_name: r.bookName,
    chapter: r.chapter,
    verse: r.verse,
    book_id: r.bookId,
  }));
}

export function insertLikedVerse(verse: CategoryVerse): void {
  db.insert(likedVerses)
    .values({
      id: verse.id,
      content: verse.content,
      bookName: verse.book_name,
      chapter: verse.chapter,
      verse: verse.verse,
      bookId: verse.book_id,
      createdAt: Date.now(),
    })
    .run();
}

export function deleteLikedVerse(id: number): void {
  db.delete(likedVerses).where(eq(likedVerses.id, id)).run();
}

export function deleteAllLikedVerses(): void {
  db.delete(likedVerses).run();
}
